import { openDB, type IDBPDatabase } from 'idb'
import type { Task } from '../types/task'

const DB_NAME = 'taskboard'
const DB_VERSION = 1
const STORE = 'tasks'

let _db: IDBPDatabase | null = null

async function getDb(): Promise<IDBPDatabase> {
  if (_db) return _db
  _db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('status', 'status')
        store.createIndex('dueDate', 'dueDate')
      }
    },
  })
  return _db
}

export async function getAllTasks(): Promise<Task[]> {
  const db = await getDb()
  return db.getAll(STORE)
}

export async function getTask(id: string): Promise<Task | undefined> {
  const db = await getDb()
  return db.get(STORE, id)
}

export async function addTask(task: Task): Promise<void> {
  const db = await getDb()
  await db.add(STORE, task)
}

export async function updateTask(task: Task): Promise<void> {
  const db = await getDb()
  await db.put(STORE, task)
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDb()
  await db.delete(STORE, id)
}
