import { Router } from 'express';
import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { db, initializeStudentAccount, ensureGoogleAuthColumns } from '../db.js';
import { hashPassword, verifyPassword, signToken, requireAuth, type AuthedRequest } from '../auth.js';
import { addRewards, awardAchievement, touchUserStreak } from '../progression.js';

ensureGoogleAuthColumns();

const router = Router();

function getGoogleClientId(): string | null {
  const id = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  return id || null;
}

export function getPublicUser(userId: number) {
  const row = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.email, u.role, u.created_at,
           u.avatar_url, u.auth_provider,
           sp.avatar_color, sp.equipped_skin, sp.unlocked_skins_json, sp.xp, sp.coins,
           sp.level, sp.rank_title, sp.streak_days, sp.last_world_slug, sp.last_level_slug,
           s.name as skin_name, s.primary_color, s.secondary_color, s.visor_color,
           rc.code as referral_code
    FROM users u
    JOIN student_profiles sp ON sp.user_id = u.id
    LEFT JOIN skins s ON s.code = sp.equipped_skin
    LEFT JOIN referral_codes rc ON rc.user_id = u.id
    WHERE u.id = ?
  `).get(userId) as Record<string, unknown> | undefined;

  if (!row) return null;
  return {
    ...row,
    unlocked_skins: JSON.parse((row.unlocked_skins_json as string) || '["cyber-scout"]'),
  };
}

router.post('/register', (req, res) => {
  const { username, password, displayName, email, referralCode } = req.body as {
    username?: string;
    password?: string;
    displayName?: string;
    email?: string;
    referralCode?: string;
  };

  const cleanUsername = (username || '').trim().toLowerCase();
  const cleanDisplay = (displayName || username || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase() || null;

  if (!cleanUsername || cleanUsername.length < 3 || !/^[a-z0-9_]+$/.test(cleanUsername)) {
    res.status(400).json({ error: 'Username must be at least 3 characters (letters, numbers, underscores only).' });
    return;
  }
  if (!password || password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(cleanUsername);
  if (existing) {
    res.status(409).json({ error: 'Username is already taken. Choose another callsign.' });
    return;
  }

  if (cleanEmail) {
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existingEmail) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
  }

  const info = db.prepare(`
    INSERT INTO users (username, display_name, email, password_hash, role)
    VALUES (?, ?, ?, ?, 'student')
  `).run(cleanUsername, cleanDisplay || cleanUsername, cleanEmail, hashPassword(password));

  const userId = Number(info.lastInsertRowid);
  initializeStudentAccount(userId, cleanUsername, 50);

  let referralApplied = false;
  const cleanRef = (referralCode || '').trim().toUpperCase();
  if (cleanRef) {
    const refOwner = db.prepare('SELECT user_id, code FROM referral_codes WHERE code = ?').get(cleanRef) as
      | { user_id: number; code: string }
      | undefined;
    // Prevent self-referral or duplicate referral
    if (refOwner && refOwner.user_id !== userId) {
      db.prepare(`
        INSERT INTO referrals (referrer_user_id, referred_user_id, referral_code, status, referrer_coins_awarded, welcome_coins_awarded)
        VALUES (?, ?, ?, 'verified', 100, 50)
      `).run(refOwner.user_id, userId, refOwner.code);

      addRewards(refOwner.user_id, 0, 100, 'referral_bonus', userId, `Referral bonus for inviting ${cleanUsername}`);
      addRewards(userId, 0, 50, 'referral_welcome', refOwner.user_id, `Welcome bonus via referral ${refOwner.code}`);
      awardAchievement(refOwner.user_id, 'social_connector');
      referralApplied = true;
    }
  }

  const token = signToken({ userId, username: cleanUsername, role: 'student' });
  res.status(201).json({
    token,
    user: getPublicUser(userId),
    referralApplied,
  });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  const cleanUsername = (username || '').trim().toLowerCase();

  if (!cleanUsername || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const user = db.prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?').get(cleanUsername) as
    | { id: number; username: string; password_hash: string; role: 'student' | 'admin' }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  touchUserStreak(user.id);
  const token = signToken({ userId: user.id, username: user.username, role: user.role });
  res.json({
    token,
    user: getPublicUser(user.id),
  });
});

router.get('/google-config', (_req, res) => {
  const clientId = getGoogleClientId();
  res.json({
    enabled: Boolean(clientId),
    clientId,
  });
});

router.post('/google', async (req, res) => {
  const { credential, referralCode } = req.body as {
    credential?: string;
    referralCode?: string;
  };

  const clientId = getGoogleClientId();
  if (!clientId) {
    res.status(503).json({
      error: 'Google Sign-In is not configured on the server yet. Set GOOGLE_CLIENT_ID in your server environment.',
    });
    return;
  }

  if (!credential || typeof credential !== 'string') {
    res.status(400).json({ error: 'Missing Google ID token credential.' });
    return;
  }

  try {
    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.sub || !payload.email) {
      res.status(401).json({ error: 'Invalid Google identity token payload.' });
      return;
    }

    if (payload.email_verified !== true) {
      res.status(403).json({ error: 'Your Google account email must be verified before signing in.' });
      return;
    }

    const googleId = payload.sub;
    const cleanEmail = payload.email.trim().toLowerCase();
    const displayName = (payload.name || cleanEmail.split('@')[0]).trim();
    const avatarUrl = payload.picture || null;

    // 1. Check by verified google_id
    let existing = db
      .prepare('SELECT id, username, role FROM users WHERE google_id = ?')
      .get(googleId) as { id: number; username: string; role: 'student' | 'admin' } | undefined;

    let isNewUser = false;
    let linkedExisting = false;

    // 2. If not found by google_id, safely link to existing verified email account (preserving all progress)
    if (!existing) {
      const byEmail = db
        .prepare('SELECT id, username, role, google_id FROM users WHERE LOWER(email) = ?')
        .get(cleanEmail) as
        | { id: number; username: string; role: 'student' | 'admin'; google_id: string | null }
        | undefined;

      if (byEmail) {
        if (byEmail.google_id && byEmail.google_id !== googleId) {
          res.status(409).json({ error: 'This email is already linked to a different Google account.' });
          return;
        }
        db.prepare('UPDATE users SET google_id = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?').run(
          googleId,
          avatarUrl,
          byEmail.id
        );
        existing = { id: byEmail.id, username: byEmail.username, role: byEmail.role };
        linkedExisting = true;
      }
    } else if (avatarUrl) {
      db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').run(avatarUrl, existing.id);
    }

    // 3. Otherwise create a brand new Google student account (no password required)
    let referralApplied = false;
    if (!existing) {
      const baseUsername =
        cleanEmail
          .split('@')[0]
          .replace(/[^a-z0-9_]/gi, '_')
          .toLowerCase()
          .slice(0, 16) || 'student';
      let candidate = baseUsername.length >= 3 ? baseUsername : `${baseUsername}_c2l`;
      while (db.prepare('SELECT id FROM users WHERE username = ?').get(candidate)) {
        candidate = `${baseUsername.slice(0, 12)}_${Math.floor(100 + Math.random() * 899)}`;
      }

      const randomSecret = crypto.randomBytes(32).toString('hex');
      const info = db
        .prepare(
          `INSERT INTO users (username, display_name, email, password_hash, role, google_id, avatar_url, auth_provider)
           VALUES (?, ?, ?, ?, 'student', ?, ?, 'google')`
        )
        .run(candidate, displayName, cleanEmail, hashPassword(randomSecret), googleId, avatarUrl);

      const newUserId = Number(info.lastInsertRowid);
      initializeStudentAccount(newUserId, candidate, 50);

      const cleanRef = (referralCode || '').trim().toUpperCase();
      if (cleanRef) {
        const refOwner = db.prepare('SELECT user_id, code FROM referral_codes WHERE code = ?').get(cleanRef) as
          | { user_id: number; code: string }
          | undefined;
        if (refOwner && refOwner.user_id !== newUserId) {
          db.prepare(
            `INSERT INTO referrals (referrer_user_id, referred_user_id, referral_code, status, referrer_coins_awarded, welcome_coins_awarded)
             VALUES (?, ?, ?, 'verified', 100, 50)`
          ).run(refOwner.user_id, newUserId, refOwner.code);
          addRewards(refOwner.user_id, 0, 100, 'referral_bonus', newUserId, `Referral bonus for inviting ${candidate}`);
          addRewards(newUserId, 0, 50, 'referral_welcome', refOwner.user_id, `Welcome bonus via referral ${refOwner.code}`);
          awardAchievement(refOwner.user_id, 'social_connector');
          referralApplied = true;
        }
      }

      existing = { id: newUserId, username: candidate, role: 'student' };
      isNewUser = true;
    } else {
      touchUserStreak(existing.id);
    }

    const token = signToken({ userId: existing.id, username: existing.username, role: existing.role });
    res.json({
      token,
      user: getPublicUser(existing.id),
      isNewUser,
      linkedExisting,
      referralApplied,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Google authentication verification failed';
    res.status(401).json({ error: `Google token verification failed: ${message}` });
  }
});

router.patch('/profile', requireAuth, (req: AuthedRequest, res) => {
  const { displayName } = req.body as { displayName?: string };
  const cleanName = (displayName || '').trim();
  if (!cleanName || cleanName.length < 2) {
    res.status(400).json({ error: 'Display name must be at least 2 characters.' });
    return;
  }
  db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(cleanName, req.user!.userId);
  res.json({ user: getPublicUser(req.user!.userId) });
});

router.get('/me', requireAuth, (req: AuthedRequest, res) => {
  const user = getPublicUser(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user });
});

export default router;
