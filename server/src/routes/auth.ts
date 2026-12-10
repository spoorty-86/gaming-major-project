import { Router } from 'express';
import { db, initializeStudentAccount } from '../db.js';
import { hashPassword, verifyPassword, signToken, requireAuth, type AuthedRequest } from '../auth.js';
import { addRewards, awardAchievement, touchUserStreak } from '../progression.js';

const router = Router();

export function getPublicUser(userId: number) {
  const row = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.email, u.role, u.created_at,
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

router.get('/me', requireAuth, (req: AuthedRequest, res) => {
  const user = getPublicUser(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user });
});

export default router;
