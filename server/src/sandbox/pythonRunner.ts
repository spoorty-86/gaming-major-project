import { Worker } from 'node:worker_threads';
import type { CodeRunResult } from './javaRunner.js';

const WORKER_SCRIPT = `
const { parentPort, workerData } = require('node:worker_threads');

const BLOCKED = /\\b(__import__|eval|exec|open|compile|globals|locals|os|sys|subprocess|socket|require|process|globalThis|Function)\\b/;

function translatePythonExpr(expr) {
  let s = expr.trim();
  // List comprehension [expr for var in iter (if cond)?]
  s = s.replace(/\\[([^\\[\\]]+?)\\s+for\\s+([A-Za-z_][A-Za-z0-9_]*)\\s+in\\s+([^\\]]+?)(?:\\s+if\\s+([^\\]]+?))?\\]/g,
    (_, body, v, iter, cond) => {
      const arr = '__py_iter(' + iter.trim() + ')';
      if (cond) {
        return arr + '.filter((' + v + ') => ' + cond.trim() + ').map((' + v + ') => ' + body.trim() + ')';
      }
      return arr + '.map((' + v + ') => ' + body.trim() + ')';
    }
  );
  // Python operators & literals
  s = s
    .replace(/\\bTrue\\b/g, 'true')
    .replace(/\\bFalse\\b/g, 'false')
    .replace(/\\bNone\\b/g, 'null')
    .replace(/\\band\\b/g, '&&')
    .replace(/\\bor\\b/g, '||')
    .replace(/\\bnot\\s+/g, '!')
    .replace(/([A-Za-z0-9_\\)\\]]+)\\s*\\/\\/\\s*([A-Za-z0-9_\\(\\[]+)/g, 'Math.floor(($1)/($2))')
    .replace(/\\*\\*/g, '**');
  // f-strings f"..." or f'...'
  s = s.replace(/f(["'])((?:\\\\.|(?!\\1).)*)\\1/g, (_, q, inner) => {
    const tpl = inner.replace(/\\{([^}]+)\\}/g, (_, e) => '\${' + e + '}');
    return '\`' + tpl + '\`';
  });
  // Python slicing x[a:b] or x[::-1]
  s = s.replace(/([A-Za-z_][A-Za-z0-9_]*)\\[:\\s*:\\s*-1\\]/g, '__py_rev($1)');
  s = s.replace(/([A-Za-z_][A-Za-z0-9_]*)\\[([^:\\]]*):([^:\\]]*)\\]/g, (_, arr, a, b) => {
    const start = a.trim() || '0';
    const end = b.trim() || 'undefined';
    return arr + '.slice(' + start + ', ' + end + ')';
  });
  // Tuple unpacking a, b = ...
  return s;
}

function transpilePython(code) {
  const lines = code.replace(/\\r\\n/g, '\\n').split('\\n');
  const out = [];
  const indentStack = [0];
  const declaredVars = new Set();

  const closeBlocks = (targetIndent) => {
    while (indentStack.length > 1 && indentStack[indentStack.length - 1] > targetIndent) {
      indentStack.pop();
      out.push('}');
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    // Strip trailing comments outside quotes simply
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const indent = raw.match(/^\\s*/)[0].length;
    if (indent < indentStack[indentStack.length - 1]) {
      closeBlocks(indent);
    }

    // class Foo:
    let m;
    if ((m = trimmed.match(/^class\\s+([A-Za-z_][A-Za-z0-9_]*)(?:\\(([^)]*)\\))?\\s*:/))) {
      const clsName = m[1];
      const base = m[2] ? ' extends ' + m[2].trim() : '';
      out.push('class ' + clsName + base + ' {');
      indentStack.push(indent + 1);
      continue;
    }

    // def fn(args):
    if ((m = trimmed.match(/^def\\s+([A-Za-z_][A-Za-z0-9_]*)\\s*\\(([^)]*)\\)\\s*:/))) {
      const fnName = m[1];
      const params = m[2].split(',').map(p => p.trim()).filter(Boolean).filter(p => p !== 'self').join(', ');
      if (indentStack.length > 1 && out.some(l => l.startsWith('class '))) {
        if (fnName === '__init__') {
          out.push('constructor(' + params + ') { const self = this;');
        } else {
          out.push(fnName + '(' + params + ') { const self = this;');
        }
      } else {
        out.push('function ' + fnName + '(' + params + ') {');
      }
      indentStack.push(indent + 1);
      continue;
    }

    if ((m = trimmed.match(/^if\\s+(.+):$/))) {
      out.push('if (' + translatePythonExpr(m[1]) + ') {');
      indentStack.push(indent + 1);
      continue;
    }
    if ((m = trimmed.match(/^elif\\s+(.+):$/))) {
      out.push('else if (' + translatePythonExpr(m[1]) + ') {');
      indentStack.push(indent + 1);
      continue;
    }
    if (/^else\\s*:$/.test(trimmed)) {
      out.push('else {');
      indentStack.push(indent + 1);
      continue;
    }
    if ((m = trimmed.match(/^for\\s+([A-Za-z_][A-Za-z0-9_,\\s]*)\\s+in\\s+(.+):$/))) {
      const lhs = m[1].trim();
      const rhs = translatePythonExpr(m[2]);
      if (lhs.includes(',')) {
        out.push('for (const [' + lhs + '] of __py_iter(' + rhs + ')) {');
      } else {
        out.push('for (let ' + lhs + ' of __py_iter(' + rhs + ')) {');
      }
      indentStack.push(indent + 1);
      continue;
    }
    if ((m = trimmed.match(/^while\\s+(.+):$/))) {
      out.push('while (' + translatePythonExpr(m[1]) + ') {');
      indentStack.push(indent + 1);
      continue;
    }
    if (/^try\\s*:$/.test(trimmed)) {
      out.push('try {');
      indentStack.push(indent + 1);
      continue;
    }
    if (/^except.*:$/.test(trimmed)) {
      out.push('catch (__py_err) {');
      indentStack.push(indent + 1);
      continue;
    }
    if (/^finally\\s*:$/.test(trimmed)) {
      out.push('finally {');
      indentStack.push(indent + 1);
      continue;
    }
    if (trimmed === 'pass') {
      continue;
    }
    if (trimmed === 'break' || trimmed === 'continue') {
      out.push(trimmed + ';');
      continue;
    }
    if ((m = trimmed.match(/^return\\b(.*)$/))) {
      out.push('return ' + (m[1].trim() ? translatePythonExpr(m[1]) : '') + ';');
      continue;
    }

    // Assignment: x = expr (not ==, !=, <=, >=)
    if ((m = trimmed.match(/^([A-Za-z_][A-Za-z0-9_\\.]*)\\s*(=|\\+=|-=|\\*=|\\/=)\\s*(.+)$/))) {
      const lhs = m[1].trim();
      const op = m[2];
      const rhs = translatePythonExpr(m[3]);
      if (op === '=' && !lhs.includes('.') && !declaredVars.has(lhs)) {
        declaredVars.add(lhs);
        out.push('let ' + lhs + ' = ' + rhs + ';');
      } else {
        out.push(lhs + ' ' + op + ' ' + rhs + ';');
      }
      continue;
    }

    // Tuple destructuring a, b = ...
    if ((m = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*(?:\\s*,\\s*[A-Za-z_][A-Za-z0-9_]*)+)\\s*=\\s*(.+)$/))) {
      const vars = m[1].split(',').map(v => v.trim());
      const rhs = translatePythonExpr(m[2]);
      out.push('let [' + vars.join(', ') + '] = __py_iter(' + rhs + ');');
      vars.forEach(v => declaredVars.add(v));
      continue;
    }

    // Fallback statement / expression
    out.push(translatePythonExpr(trimmed) + ';');
  }

  closeBlocks(0);
  return out.join('\\n');
}

try {
  const { code, stdin } = workerData;
  if (BLOCKED.test(code)) {
    throw new Error('Restricted Python keyword or module blocked by sandbox policy.');
  }

  const inputLines = String(stdin || '').replace(/\\r\\n/g, '\\n').split('\\n');
  let inputIdx = 0;
  let stdout = '';

  const __py_fmt = (v) => {
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (v === null || v === undefined) return 'None';
    if (Array.isArray(v)) return '[' + v.map(x => typeof x === 'string' ? "'" + x + "'" : __py_fmt(x)).join(', ') + ']';
    return String(v);
  };

  const print = (...args) => {
    stdout += args.map(__py_fmt).join(' ') + '\\n';
  };
  const input = (prompt = '') => {
    if (prompt) stdout += String(prompt);
    return inputIdx < inputLines.length ? inputLines[inputIdx++] : '';
  };
  const int = (x) => parseInt(x, 10);
  const float = (x) => parseFloat(x);
  const str = (x) => __py_fmt(x);
  const bool = (x) => Boolean(x);
  const len = (x) => (x instanceof Set || x instanceof Map ? x.size : x.length);
  const abs = (x) => Math.abs(x);
  const round = (x, n = 0) => Number(x.toFixed(n));
  const min = (...args) => (args.length === 1 && Array.isArray(args[0]) ? Math.min(...args[0]) : Math.min(...args));
  const max = (...args) => (args.length === 1 && Array.isArray(args[0]) ? Math.max(...args[0]) : Math.max(...args));
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const range = (a, b, step = 1) => {
    let start = 0, stop = a;
    if (b !== undefined) { start = a; stop = b; }
    const res = [];
    if (step > 0) for (let i = start; i < stop; i += step) res.push(i);
    else if (step < 0) for (let i = start; i > stop; i += step) res.push(i);
    return res;
  };
  const sorted = (arr, rev = false) => {
    const cp = [...__py_iter(arr)].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
    return rev ? cp.reverse() : cp;
  };
  const list = (x) => [...__py_iter(x)];
  const set = (x) => [...new Set(__py_iter(x))];
  const enumerate = (arr, start = 0) => __py_iter(arr).map((v, i) => [i + start, v]);
  const zip = (a, b) => __py_iter(a).map((v, i) => [v, b[i]]);
  const reversed = (arr) => [...__py_iter(arr)].reverse();
  const __py_rev = (x) => typeof x === 'string' ? x.split('').reverse().join('') : [...x].reverse();
  const __py_iter = (x) => {
    if (typeof x === 'string') return x.split('');
    if (x instanceof Set) return [...x];
    if (Array.isArray(x)) return x;
    if (x && typeof x === 'object') return Object.keys(x);
    return [];
  };

  // Python string/list method shims
  if (!Array.prototype.append) {
    Object.defineProperty(Array.prototype, 'append', { value: function(v) { this.push(v); }, enumerable: false });
  }
  if (!String.prototype.upper) {
    Object.defineProperty(String.prototype, 'upper', { value: function() { return this.toUpperCase(); }, enumerable: false });
    Object.defineProperty(String.prototype, 'lower', { value: function() { return this.toLowerCase(); }, enumerable: false });
    Object.defineProperty(String.prototype, 'strip', { value: function() { return this.trim(); }, enumerable: false });
  }

  const jsCode = transpilePython(code);
  const fn = new Function(
    'print', 'input', 'int', 'float', 'str', 'bool', 'len', 'abs', 'round',
    'min', 'max', 'sum', 'range', 'sorted', 'list', 'set', 'enumerate', 'zip',
    'reversed', '__py_rev', '__py_iter',
    jsCode
  );
  fn(print, input, int, float, str, bool, len, abs, round, min, max, sum, range, sorted, list, set, enumerate, zip, reversed, __py_rev, __py_iter);

  parentPort.postMessage({ success: true, stdout: stdout.trimEnd(), stderr: '' });
} catch (err) {
  parentPort.postMessage({ success: false, stdout: '', stderr: err.message || String(err), error: err.message || String(err) });
}
`;

export function runPythonInSandbox(code: string, stdin = ''): Promise<CodeRunResult> {
  const start = performance.now();
  if (!code.trim()) {
    return Promise.resolve({ success: false, stdout: '', stderr: '', error: 'Python code cannot be empty.', executionMs: 0 });
  }

  return new Promise((resolve) => {
    let settled = false;
    const worker = new Worker(WORKER_SCRIPT, {
      eval: true,
      workerData: { code, stdin },
    });

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      resolve({
        success: false,
        stdout: '',
        stderr: '',
        error: 'Execution timed out (1.5s limit). Check for infinite loops.',
        executionMs: Math.round(performance.now() - start),
      });
    }, 1500);

    worker.on('message', (msg: { success: boolean; stdout: string; stderr: string; error?: string }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        ...msg,
        executionMs: Math.round(performance.now() - start),
      });
    });

    worker.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        success: false,
        stdout: '',
        stderr: err.message,
        error: err.message,
        executionMs: Math.round(performance.now() - start),
      });
    });
  });
}
