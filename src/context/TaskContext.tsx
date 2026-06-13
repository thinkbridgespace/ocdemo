import { createContext, useReducer, useEffect, useCallback, type ReactNode } from 'react'
import type { Task, Status } from '../types/task'
import * as repo from '../db'

interface State {
  tasks: Task[]
  loaded: boolean
  error: string | null
}

type Action =
  | { type: 'LOADED'; tasks: Task[] }
  | { type: 'ADDED'; task: Task }
  | { type: 'UPDATED'; task: Task }
  | { type: 'DELETED'; id: string }
  | { type: 'ERROR'; error: string }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'LOADED':
      return { ...state, tasks: action.tasks, loaded: true, error: null }
    case 'ADDED':
      return { ...state, tasks: [...state.tasks, action.task] }
    case 'UPDATED':
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === action.task.id ? action.task : t)),
      }
    case 'DELETED':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.id) }
    case 'ERROR':
      return { ...state, error: action.error }
    default:
      return state
  }
}

interface TaskContextValue {
  tasks: Task[]
  loaded: boolean
  error: string | null
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateTask: (task: Task) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  moveTask: (id: string, status: Status) => Promise<void>
}

export const TaskContext = createContext<TaskContextValue | null>(null)

function generateId(): string {
  return crypto.randomUUID()
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { tasks: [], loaded: false, error: null })

  useEffect(() => {
    repo.getAllTasks()
      .then(tasks => dispatch({ type: 'LOADED', tasks }))
      .catch(err => dispatch({ type: 'ERROR', error: err.message }))
  }, [])

  const addTask = useCallback(async (partial: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString()
    const task: Task = { ...partial, id: generateId(), createdAt: now, updatedAt: now }
    await repo.addTask(task)
    dispatch({ type: 'ADDED', task })
  }, [])

  const updateTask = useCallback(async (task: Task) => {
    const updated = { ...task, updatedAt: new Date().toISOString() }
    await repo.updateTask(updated)
    dispatch({ type: 'UPDATED', task: updated })
  }, [])

  const deleteTask = useCallback(async (id: string) => {
    await repo.deleteTask(id)
    dispatch({ type: 'DELETED', id })
  }, [])

  const moveTask = useCallback(async (id: string, status: Status) => {
    const task = state.tasks.find(t => t.id === id)
    if (!task) return
    await updateTask({ ...task, status })
  }, [state.tasks, updateTask])

  return (
    <TaskContext value={{ tasks: state.tasks, loaded: state.loaded, error: state.error, addTask, updateTask, deleteTask, moveTask }}>
      {children}
    </TaskContext>
  )
}
