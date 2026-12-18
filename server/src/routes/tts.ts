import { Router, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CACHE_DIR = path.join(__dirname, '..', '..', 'cache', 'tts');
fs.mkdirSync(CACHE_DIR, { recursive: true });

export type SupportedLang = 'en' | 'kn' | 'te' | 'hi';

export const NEURAL_VOICES: Record<SupportedLang, { voice: string; locale: string; label: string }> = {
  en: { voice: 'en-IN-NeerjaNeural', locale: 'en-IN', label: 'English (India) - Neerja Neural' },
  kn: { voice: 'kn-IN-SapnaNeural', locale: 'kn-IN', label: 'Kannada - Sapna Neural' },
  te: { voice: 'te-IN-ShrutiNeural', locale: 'te-IN', label: 'Telugu - Shruti Neural' },
  hi: { voice: 'hi-IN-SwaraNeural', locale: 'hi-IN', label: 'Hindi - Swara Neural' },
};

const inFlight = new Map<string, Promise<Buffer>>();

function isSupportedLang(val: unknown): val is SupportedLang {
  return val === 'en' || val === 'kn' || val === 'te' || val === 'hi';
}

function getCacheKey(lang: SupportedLang, text: string): string {
  const voice = NEURAL_VOICES[lang].voice;
  return crypto.createHash('sha256').update(`${lang}|${voice}|${text}`).digest('hex');
}

async function synthesizeNeuralMp3(lang: SupportedLang, text: string): Promise<{ buffer: Buffer; cached: boolean }> {
  const cleanText = text.trim().slice(0, 1500);
  if (!cleanText) {
    throw new Error('Text is required for speech synthesis');
  }

  const key = getCacheKey(lang, cleanText);
  const filePath = path.join(CACHE_DIR, `${key}.mp3`);

  if (fs.existsSync(filePath)) {
    const stat = fs.statSync(filePath);
    if (stat.size > 0) {
      return { buffer: fs.readFileSync(filePath), cached: true };
    }
  }

  let promise = inFlight.get(key);
  if (!promise) {
    promise = (async () => {
      const { voice } = NEURAL_VOICES[lang];
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(cleanText, { rate: '-4%', pitch: '+0Hz' });
      const chunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const buf = Buffer.concat(chunks);
      if (buf.length < 128) {
        throw new Error(`Empty audio returned for ${lang} (${voice})`);
      }
      fs.writeFileSync(filePath, buf);
      return buf;
    })().finally(() => {
      inFlight.delete(key);
    });
    inFlight.set(key, promise);
  }

  const buffer = await promise;
  return { buffer, cached: false };
}

router.get('/voices', (_req: Request, res: Response) => {
  res.json({ voices: NEURAL_VOICES });
});

router.get('/audio', async (req: Request, res: Response) => {
  const langParam = String(req.query.lang || '').toLowerCase();
  const textParam = String(req.query.text || '');

  if (!isSupportedLang(langParam)) {
    res.status(400).json({ error: `Unsupported language "${langParam}". Expected one of: en, kn, te, hi.` });
    return;
  }

  if (!textParam.trim()) {
    res.status(400).json({ error: 'Missing query parameter "text".' });
    return;
  }

  try {
    const { buffer } = await synthesizeNeuralMp3(langParam, textParam);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.setHeader('X-TTS-Language', NEURAL_VOICES[langParam].locale);
    res.setHeader('X-TTS-Voice', NEURAL_VOICES[langParam].voice);
    res.send(buffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Neural TTS synthesis failed';
    res.status(502).json({
      error: `Voice narration unavailable for ${NEURAL_VOICES[langParam].label}: ${message}`,
      lang: langParam,
      voice: NEURAL_VOICES[langParam].voice,
    });
  }
});

router.get('/check', async (req: Request, res: Response) => {
  const langParam = String(req.query.lang || '').toLowerCase();
  const textParam = String(req.query.text || '');

  if (!isSupportedLang(langParam)) {
    res.status(400).json({ ok: false, error: `Unsupported language "${langParam}".` });
    return;
  }

  const sampleText =
    textParam.trim() ||
    (langParam === 'kn'
      ? 'ಕೋಡ್ ಟು ಲರ್ನ್ ಪರೀಕ್ಷಾ ಧ್ವನಿ.'
      : langParam === 'te'
      ? 'కోడ్ టు లెర్న్ పరీక్షా వాయిస్.'
      : langParam === 'hi'
      ? 'कोड टू लर्न परीक्षण आवाज़।'
      : 'Code2Learn neural voice test.');

  try {
    const { buffer, cached } = await synthesizeNeuralMp3(langParam, sampleText);
    res.json({
      ok: true,
      lang: langParam,
      locale: NEURAL_VOICES[langParam].locale,
      voice: NEURAL_VOICES[langParam].voice,
      bytes: buffer.length,
      cached,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Synthesis failed';
    res.status(502).json({
      ok: false,
      lang: langParam,
      locale: NEURAL_VOICES[langParam].locale,
      voice: NEURAL_VOICES[langParam].voice,
      error: message,
    });
  }
});

export default router;
