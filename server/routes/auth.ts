import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { query } from '../db.js'
import { signToken } from '../middleware/auth.js'

const router = Router()

router.post('/signup', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password || password.length < 6) {
      res.status(400).json({ error: 'Username required and password must be at least 6 characters' })
      return
    }

    const existing = await query('SELECT id FROM users WHERE username = $1', [username])
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'Username already taken' })
      return
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const result = await query(
      'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, created_at',
      [username, passwordHash]
    )
    const user = result.rows[0]
    const token = signToken({ userId: user.id, username: user.username })

    res.status(201).json({ token, user: { id: user.id, username: user.username } })
  } catch (err) {
    console.error('Signup error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      res.status(400).json({ error: 'Username and password required' })
      return
    }

    const result = await query('SELECT id, username, password_hash FROM users WHERE username = $1', [username])
    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid username or password' })
      return
    }

    const user = result.rows[0]
    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      res.status(401).json({ error: 'Invalid username or password' })
      return
    }

    const token = signToken({ userId: user.id, username: user.username })
    res.json({ token, user: { id: user.id, username: user.username } })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
