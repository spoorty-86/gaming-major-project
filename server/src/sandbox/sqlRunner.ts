import { DatabaseSync } from 'node:sqlite';

export interface SqlExecutionResult {
  success: boolean;
  columns: string[];
  rows: Array<Record<string, unknown>>;
  outputText: string;
  error?: string;
  executionMs: number;
}

export const PRACTICE_SCHEMA_INFO = [
  {
    table: 'students',
    columns: ['id (INT)', 'name (TEXT)', 'age (INT)', 'department (TEXT)', 'gpa (REAL)', 'city (TEXT)'],
    sampleRows: 5,
  },
  {
    table: 'courses',
    columns: ['id (INT)', 'code (TEXT)', 'title (TEXT)', 'credits (INT)', 'department (TEXT)'],
    sampleRows: 4,
  },
  {
    table: 'enrollments',
    columns: ['id (INT)', 'student_id (INT)', 'course_id (INT)', 'grade (TEXT)', 'semester (TEXT)'],
    sampleRows: 6,
  },
  {
    table: 'departments',
    columns: ['id (INT)', 'dept_name (TEXT)', 'budget (INT)'],
    sampleRows: 3,
  },
  {
    table: 'employees',
    columns: ['id (INT)', 'name (TEXT)', 'dept_id (INT)', 'salary (INT)', 'manager_id (INT)', 'hire_year (INT)'],
    sampleRows: 6,
  },
  {
    table: 'orders',
    columns: ['id (INT)', 'customer_name (TEXT)', 'product (TEXT)', 'amount (REAL)', 'status (TEXT)', 'order_date (TEXT)'],
    sampleRows: 5,
  },
];

function createPracticeDb(): DatabaseSync {
  const mem = new DatabaseSync(':memory:');
  mem.exec(`
    CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, age INTEGER, department TEXT, gpa REAL, city TEXT);
    INSERT INTO students VALUES
      (1, 'Aarav', 20, 'CS', 3.8, 'Bengaluru'),
      (2, 'Maya', 21, 'AI', 3.9, 'Hyderabad'),
      (3, 'Rohan', 19, 'CS', 3.2, 'Pune'),
      (4, 'Zara', 22, 'Data', 3.7, 'Mumbai'),
      (5, 'Kabir', 20, 'AI', 3.5, 'Bengaluru');

    CREATE TABLE courses (id INTEGER PRIMARY KEY, code TEXT, title TEXT, credits INTEGER, department TEXT);
    INSERT INTO courses VALUES
      (101, 'CS101', 'Intro to Python', 4, 'CS'),
      (102, 'CS202', 'Java OOP', 4, 'CS'),
      (103, 'DB301', 'SQL Mastery', 3, 'Data'),
      (104, 'AI401', 'Neural Nets', 4, 'AI');

    CREATE TABLE enrollments (id INTEGER PRIMARY KEY, student_id INTEGER, course_id INTEGER, grade TEXT, semester TEXT);
    INSERT INTO enrollments VALUES
      (1, 1, 101, 'A', 'Fall'),
      (2, 1, 103, 'A', 'Spring'),
      (3, 2, 104, 'A', 'Fall'),
      (4, 3, 101, 'B', 'Fall'),
      (5, 4, 103, 'A', 'Fall'),
      (6, 5, 102, 'B', 'Spring');

    CREATE TABLE departments (id INTEGER PRIMARY KEY, dept_name TEXT, budget INTEGER);
    INSERT INTO departments VALUES
      (1, 'Engineering', 500000),
      (2, 'Data Science', 350000),
      (3, 'Security', 280000);

    CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, salary INTEGER, manager_id INTEGER, hire_year INTEGER);
    INSERT INTO employees VALUES
      (1, 'Elena', 1, 120000, NULL, 2020),
      (2, 'Vikram', 1, 95000, 1, 2021),
      (3, 'Neha', 2, 110000, 1, 2020),
      (4, 'Arjun', 2, 85000, 3, 2023),
      (5, 'Priya', 3, 98000, 1, 2022),
      (6, 'Dev', 1, 88000, 2, 2024);

    CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_name TEXT, product TEXT, amount REAL, status TEXT, order_date TEXT);
    INSERT INTO orders VALUES
      (1, 'Aarav', 'Keyboard', 120.0, 'completed', '2026-01-10'),
      (2, 'Maya', 'Monitor', 340.0, 'completed', '2026-01-15'),
      (3, 'Aarav', 'Mouse', 45.0, 'completed', '2026-02-01'),
      (4, 'Zara', 'Headset', 150.0, 'pending', '2026-02-12'),
      (5, 'Maya', 'Dock', 210.0, 'completed', '2026-02-20');
  `);
  return mem;
}

export function runSqlInSandbox(query: string, setupSql = ''): SqlExecutionResult {
  const start = performance.now();
  const clean = query.trim();

  if (!clean) {
    return { success: false, columns: [], rows: [], outputText: '', error: 'SQL query cannot be empty.', executionMs: 0 };
  }

  const forbidden = /\b(ATTACH|DETACH|PRAGMA|VACUUM|LOAD_EXTENSION)\b/i;
  if (forbidden.test(clean)) {
    return {
      success: false,
      columns: [],
      rows: [],
      outputText: '',
      error: 'Restricted SQL command blocked by sandbox policy.',
      executionMs: 0,
    };
  }

  const mem = createPracticeDb();
  try {
    if (setupSql.trim()) {
      mem.exec(setupSql);
    }

    const statements = clean
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    let lastRows: Array<Record<string, unknown>> = [];
    for (let i = 0; i < statements.length; i++) {
      const stmtSql = statements[i];
      const isSelectLike = /^(SELECT|WITH|EXPLAIN)\b/i.test(stmtSql);
      if (isSelectLike) {
        const stmt = mem.prepare(stmtSql);
        lastRows = (stmt.all() as Array<Record<string, unknown>>).slice(0, 100);
      } else {
        mem.exec(stmtSql);
        if (i === statements.length - 1) {
          lastRows = [];
        }
      }
    }

    const columns = lastRows.length > 0 ? Object.keys(lastRows[0]) : [];
    const outputText = lastRows
      .map((row) => columns.map((c) => String(row[c] ?? 'NULL')).join(' | '))
      .join('\n');

    return {
      success: true,
      columns,
      rows: lastRows,
      outputText,
      executionMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      success: false,
      columns: [],
      rows: [],
      outputText: '',
      error: err instanceof Error ? err.message : 'SQL execution failed',
      executionMs: Math.round(performance.now() - start),
    };
  } finally {
    mem.close();
  }
}
