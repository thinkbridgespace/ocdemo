import { Router } from 'express'
import { query } from '../db.js'

const DEFAULT_USER_ID = process.env.DEFAULT_USER_ID || '4af5238a-2c41-4206-92bc-98af30963cc1'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, title, description, status, priority, due_date, created_at, updated_at FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
      [DEFAULT_USER_ID]
    )
    res.json({ tasks: result.rows })
  } catch (err) {
    console.error('Get tasks error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { title, description, status, priority, due_date } = req.body
    if (!title) {
      res.status(400).json({ error: 'Title is required' })
      return
    }
    const result = await query(
      `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, description, status, priority, due_date, created_at, updated_at`,
      [DEFAULT_USER_ID, title, description || '', status || 'backlog', priority || 'medium', due_date || '']
    )
    res.status(201).json({ task: result.rows[0] })
  } catch (err) {
    console.error('Create task error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { title, description, status, priority, due_date } = req.body
    const result = await query(
      `UPDATE tasks SET title = COALESCE($1, title), description = COALESCE($2, description),
       status = COALESCE($3, status), priority = COALESCE($4, priority),
       due_date = COALESCE($5, due_date), updated_at = now()
       WHERE id = $6 AND user_id = $7
       RETURNING id, title, description, status, priority, due_date, created_at, updated_at`,
      [title, description, status, priority, due_date, req.params.id, DEFAULT_USER_ID]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Task not found' })
      return
    }
    res.json({ task: result.rows[0] })
  } catch (err) {
    console.error('Update task error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, DEFAULT_USER_ID]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Task not found' })
      return
    }
    res.json({ deleted: true })
  } catch (err) {
    console.error('Delete task error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
