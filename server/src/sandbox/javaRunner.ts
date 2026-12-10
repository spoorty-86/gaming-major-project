import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const JAVA_HOME_BIN = 'C:\\Program Files\\Java\\jdk-24\\bin';
const JAVAC_BIN = path.join(JAVA_HOME_BIN, 'javac.exe');
const JAVA_BIN = path.join(JAVA_HOME_BIN, 'java.exe');

export interface CodeRunResult {
  success: boolean;
  stdout: string;
  stderr: string;
  error?: string;
  executionMs: number;
}

const BLOCKED_JAVA_PATTERNS = [
  /java\.io\.File/i,
  /java\.nio\.file/i,
  /Runtime\.getRuntime/i,
  /ProcessBuilder/i,
  /java\.net\./i,
  /ClassLoader/i,
  /System\.exit/i,
];

function execProcess(
  bin: string,
  args: string[],
  cwd: string,
  stdinText: string,
  timeoutMs: number
): Promise<{ code: number | null; stdout: string; stderr: string; timedOut: boolean; errMsg?: string }> {
  return new Promise((resolve) => {
    const child = spawn(bin, args, {
      cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < 16384) stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < 16384) stderr += chunk.toString();
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr, timedOut, errMsg: err.message });
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });

    if (stdinText) {
      child.stdin.write(stdinText);
    }
    child.stdin.end();
  });
}

export async function runJavaInSandbox(sourceCode: string, stdin = ''): Promise<CodeRunResult> {
  const start = performance.now();
  const code = sourceCode.trim();
  if (!code) {
    return { success: false, stdout: '', stderr: '', error: 'Java code cannot be empty.', executionMs: 0 };
  }

  for (const pat of BLOCKED_JAVA_PATTERNS) {
    if (pat.test(code)) {
      return {
        success: false,
        stdout: '',
        stderr: '',
        error: 'Restricted Java API blocked by sandbox security policy.',
        executionMs: 0,
      };
    }
  }

  const classMatch = code.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/) || code.match(/class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  const className = classMatch ? classMatch[1] : 'Main';

  const tempDir = path.join(os.tmpdir(), `c2l_java_${crypto.randomUUID()}`);
  await fs.mkdir(tempDir, { recursive: true });

  try {
    const sourceFile = path.join(tempDir, `${className}.java`);
    await fs.writeFile(sourceFile, code, 'utf8');

    const compile = await execProcess(JAVAC_BIN, [`${className}.java`], tempDir, '', 5000);
    if (compile.timedOut) {
      return {
        success: false,
        stdout: compile.stdout,
        stderr: compile.stderr,
        error: 'Compilation timed out (5s limit).',
        executionMs: Math.round(performance.now() - start),
      };
    }
    if (compile.code !== 0) {
      return {
        success: false,
        stdout: compile.stdout,
        stderr: compile.stderr,
        error: compile.stderr || compile.errMsg || 'Compilation failed.',
        executionMs: Math.round(performance.now() - start),
      };
    }

    const run = await execProcess(JAVA_BIN, ['-Xmx64m', '-cp', tempDir, className], tempDir, stdin, 3000);
    if (run.timedOut) {
      return {
        success: false,
        stdout: run.stdout,
        stderr: run.stderr,
        error: 'Execution timed out (3s limit). Check for infinite loops.',
        executionMs: Math.round(performance.now() - start),
      };
    }

    return {
      success: run.code === 0,
      stdout: run.stdout.trimEnd(),
      stderr: run.stderr.trimEnd(),
      error: run.code !== 0 ? run.stderr || run.errMsg || `Exited with code ${run.code}` : undefined,
      executionMs: Math.round(performance.now() - start),
    };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}
