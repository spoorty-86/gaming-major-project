import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runSeed } from './seed.js';
import { ensureAptitudeWorld } from './aptitudeMigration.js';
import authRoutes from './routes/auth.js';
import learningRoutes from './routes/learning.js';
import gamesRoutes from './routes/games.js';
import codingRoutes from './routes/coding.js';
import assessmentsRoutes from './routes/assessments.js';
import socialRoutes from './routes/social.js';
import adminRoutes from './routes/admin.js';
import ttsRoutes from './routes/tts.js';
import aptitudeRoutes from './routes/aptitude.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from workspace root or server folder if present
for (const envPath of [
  path.join(__dirname, '..', '.env'),
  path.join(__dirname, '..', '..', '.env'),
]) {
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq > 0) {
        const k = trimmed.slice(0, eq).trim();
        const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
        if (k && !(k in process.env)) process.env[k] = v;
      }
    }
  }
}

runSeed(false);
ensureAptitudeWorld();

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Code2Learn Ecosystem API' });
});

app.use('/api/auth', authRoutes);
app.use('/api', learningRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/assessments', assessmentsRoutes);
app.use('/api', socialRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tts', ttsRoutes);
app.use('/api/aptitude', aptitudeRoutes);

const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Code2Learn API listening on http://localhost:${PORT}`);
});
