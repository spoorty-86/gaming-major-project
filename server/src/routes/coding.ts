import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { runSqlInSandbox, PRACTICE_SCHEMA_INFO } from '../sandbox/sqlRunner.js';
import { runJavaInSandbox } from '../sandbox/javaRunner.js';
import { runPythonInSandbox } from '../sandbox/pythonRunner.js';
import {
  addRewards,
  awardAchievement,
  checkAndUnlockLevelProgression,
  getOrCreateProgress,
  getOrCreateLessonProgress,
} from '../progression.js';

const router = Router();

function normalizeOut(s: string): string {
  return s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();
}

async function executeByWorld(worldSlug: string, code: string, stdin: string) {
  if (worldSlug === 'sql') {
    const r = runSqlInSandbox(code);
    return {
      success: r.success,
      stdout: r.outputText,
      stderr: r.error || '',
      error: r.error,
      columns: r.columns,
      rows: r.rows,
      executionMs: r.executionMs,
    };
  }
  if (worldSlug === 'java') {
    const r = await runJavaInSandbox(code, stdin);
    return { ...r, columns: [], rows: [] };
  }
  const r = await runPythonInSandbox(code, stdin);
  return { ...r, columns: [], rows: [] };
}

router.get('/sql-schema', requireAuth, (_req, res) => {
  res.json({ tables: PRACTICE_SCHEMA_INFO });
});

router.post('/:problemId/run', requireAuth, async (req: AuthedRequest, res) => {
  const problemId = Number(req.params.problemId);
  const { code, customInput } = req.body as { code?: string; customInput?: string };

  const problem = db.prepare(`
    SELECT cp.*, w.slug as world_slug
    FROM coding_problems cp
    JOIN worlds w ON w.id = cp.world_id
    WHERE cp.id = ?
  `).get(problemId) as { id: number; world_slug: string; sample_input: string } | undefined;

  if (!problem) {
    res.status(404).json({ error: 'Coding problem not found' });
    return;
  }

  const stdin = typeof customInput === 'string' ? customInput : problem.sample_input;
  const result = await executeByWorld(problem.world_slug, code || '', stdin);
  res.json(result);
});

router.post('/:problemId/submit', requireAuth, async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const problemId = Number(req.params.problemId);
  const { code } = req.body as { code?: string };

  const problem = db.prepare(`
    SELECT cp.*, w.slug as world_slug
    FROM coding_problems cp
    JOIN worlds w ON w.id = cp.world_id
    WHERE cp.id = ?
  `).get(problemId) as
    | {
        id: number;
        difficulty_level_id: number;
        world_id: number;
        topic_id: number | null;
        world_slug: string;
        title: string;
        xp_reward: number;
        coin_reward: number;
      }
    | undefined;

  if (!problem) {
    res.status(404).json({ error: 'Coding problem not found' });
    return;
  }

  const testCases = db
    .prepare('SELECT id, input_data, expected_output, is_sample FROM test_cases WHERE coding_problem_id = ? ORDER BY id ASC')
    .all(problemId) as Array<{ id: number; input_data: string; expected_output: string; is_sample: number }>;

  const results = [];
  let allPassed = true;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = await executeByWorld(problem.world_slug, code || '', tc.input_data);
    const actualNorm = normalizeOut(execRes.stdout || '');
    const expectedNorm = normalizeOut(tc.expected_output);
    const passed = execRes.success && actualNorm === expectedNorm;
    if (!passed) allPassed = false;

    results.push({
      index: i + 1,
      isSample: tc.is_sample === 1,
      input: tc.is_sample === 1 ? tc.input_data : '(Hidden Test Case)',
      expected: tc.is_sample === 1 ? expectedNorm : '(Hidden)',
      actual: actualNorm,
      error: execRes.error,
      passed,
      executionMs: execRes.executionMs,
      columns: execRes.columns,
      rows: execRes.rows,
    });
  }

  let xpEarned = 0;
  let coinsEarned = 0;
  let progression = null;

  const prog = getOrCreateProgress(userId, problem.difficulty_level_id);
  const completedArr = JSON.parse(prog.problems_completed_json) as number[];

  const passedCount = results.filter((r) => r.passed).length;
  db.prepare(`
    INSERT INTO coding_submissions (user_id, coding_problem_id, code, all_passed, passed_count, total_count)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(userId, problemId, code || '', allPassed ? 1 : 0, passedCount, results.length);

  if (allPassed) {
    const firstSolve = !completedArr.includes(problemId);
    if (firstSolve) {
      completedArr.push(problemId);
      db.prepare(`
        UPDATE student_progress SET problems_completed_json = ?, last_section = 'coding', updated_at = datetime('now')
        WHERE id = ?
      `).run(JSON.stringify(completedArr), prog.id);
      xpEarned = problem.xp_reward;
      coinsEarned = problem.coin_reward;
      addRewards(userId, xpEarned, coinsEarned, 'coding', problemId, `Solved: ${problem.title}`, problem.world_id);
      awardAchievement(userId, 'first_code');
    }
    if (problem.topic_id) {
      const tRow = db.prepare('SELECT order_index FROM topics WHERE id = ?').get(problem.topic_id) as
        | { order_index: number }
        | undefined;
      const lp = getOrCreateLessonProgress(userId, problem.topic_id, problem.difficulty_level_id, tRow?.order_index || 1);
      db.prepare(`
        UPDATE student_lesson_progress
        SET step_coding_done = 1, current_step = MAX(current_step, 5), updated_at = datetime('now')
        WHERE id = ?
      `).run(lp.id);
    }
    progression = checkAndUnlockLevelProgression(userId, problem.difficulty_level_id);
  }

  res.json({
    allPassed,
    passedCount: results.filter((r) => r.passed).length,
    totalCount: results.length,
    results,
    xpEarned,
    coinsEarned,
    problemsCompleted: completedArr,
    progression,
  });
});

export default router;
