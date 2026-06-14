import { Router } from 'express'
import { query } from '../db.js'

const DEFAULT_USER_ID = process.env.DEFAULT_USER_ID || '4af5238a-2c41-4206-92bc-98af30963cc1'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const q = (req.query.q as string) || ''
    if (!q.trim()) {
      res.json({ tasks: [] })
      return
    }

    const result = await query(
      `SELECT id, title, description, status, priority, due_date, created_at, updated_at
       FROM tasks
       WHERE user_id = $1
         AND to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(description, ''))
           @@ plainto_tsquery('english', $2)
       ORDER BY created_at DESC
       LIMIT 50`,
      [DEFAULT_USER_ID, q]
    )

    res.json({ tasks: result.rows })
  } catch (err) {
    console.error('Search error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
