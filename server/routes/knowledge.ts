import { Router } from 'express'
import { query } from '../db.js'

const DEFAULT_USER_ID = process.env.DEFAULT_USER_ID || '4af5238a-2c41-4206-92bc-98af30963cc1'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    const tasks = await query(
      `SELECT id, title, description, status, priority, due_date, created_at, updated_at
       FROM tasks WHERE user_id = $1
       ORDER BY created_at DESC`,
      [DEFAULT_USER_ID]
    )

    const statusCounts = await query(
      'SELECT status, COUNT(*)::int as count FROM tasks WHERE user_id = $1 GROUP BY status',
      [DEFAULT_USER_ID]
    )

    const priorityCounts = await query(
      'SELECT priority, COUNT(*)::int as count FROM tasks WHERE user_id = $1 GROUP BY priority',
      [DEFAULT_USER_ID]
    )

    const overdue = await query(
      `SELECT COUNT(*)::int as count FROM tasks
       WHERE user_id = $1 AND status != 'done' AND due_date != '' AND due_date::date < CURRENT_DATE`,
      [DEFAULT_USER_ID]
    )

    const byStatus: Record<string, number> = {}
    for (const row of statusCounts.rows) byStatus[row.status] = row.count

    const byPriority: Record<string, number> = {}
    for (const row of priorityCounts.rows) byPriority[row.priority] = row.count

    res.json({
      tasks: tasks.rows,
      summary: {
        total: tasks.rows.length,
        byStatus,
        byPriority,
        overdue: overdue.rows[0]?.count ?? 0,
      },
    })
  } catch (err) {
    console.error('Knowledge error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.get('/summary', async (_req, res) => {
  try {
    const total = await query('SELECT COUNT(*)::int as count FROM tasks WHERE user_id = $1', [DEFAULT_USER_ID])
    const statusCounts = await query('SELECT status, COUNT(*)::int as count FROM tasks WHERE user_id = $1 GROUP BY status', [DEFAULT_USER_ID])
    const priorityCounts = await query('SELECT priority, COUNT(*)::int as count FROM tasks WHERE user_id = $1 GROUP BY priority', [DEFAULT_USER_ID])
    const overdue = await query(
       `SELECT COUNT(*)::int as count FROM tasks WHERE user_id = $1 AND status != 'done' AND due_date != '' AND due_date::date < CURRENT_DATE`,
      [DEFAULT_USER_ID]
    )

    const byStatus: Record<string, number> = {}
    for (const row of statusCounts.rows) byStatus[row.status] = row.count

    const byPriority: Record<string, number> = {}
    for (const row of priorityCounts.rows) byPriority[row.priority] = row.count

    res.json({
      total: total.rows[0]?.count ?? 0,
      byStatus,
      byPriority,
      overdue: overdue.rows[0]?.count ?? 0,
    })
  } catch (err) {
    console.error('Knowledge summary error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
