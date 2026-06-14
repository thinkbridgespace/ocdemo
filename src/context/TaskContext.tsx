import { createContext, useReducer, useEffect, useCallback, useContext, type ReactNode } from 'react'
import type { Task, Status } from '../types/task'
import { api } from '../lib/api'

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

function mapTaskKeys(task: Record<string, unknown>): Task {
  return {
    id: task.id as string,
    title: task.title as string,
    description: (task.description as string) || '',
    status: task.status as Status,
    priority: (task.priority as Task['priority']) || 'medium',
    dueDate: (task.due_date as string) || '',
    createdAt: task.created_at as string,
    updatedAt: task.updated_at as string,
  }
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { tasks: [], loaded: false, error: null })

  useEffect(() => {
    api.tasks.list()
      .then(data => dispatch({ type: 'LOADED', tasks: (data.tasks as unknown as Record<string, unknown>[]).map(mapTaskKeys) }))
      .catch(err => dispatch({ type: 'ERROR', error: err.message }))
  }, [])

  const addTask = useCallback(async (partial: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const data = await api.tasks.create({
      title: partial.title,
      description: partial.description,
      status: partial.status,
      priority: partial.priority,
      due_date: partial.dueDate,
    })
    dispatch({ type: 'ADDED', task: mapTaskKeys(data.task as unknown as Record<string, unknown>) })
  }, [])

  const updateTask = useCallback(async (task: Task) => {
    const data = await api.tasks.update(task.id, task as unknown as Record<string, unknown>)
    dispatch({ type: 'UPDATED', task: mapTaskKeys(data.task as unknown as Record<string, unknown>) })
  }, [])

  const deleteTask = useCallback(async (id: string) => {
    await api.tasks.delete(id)
    dispatch({ type: 'DELETED', id })
  }, [])

  const moveTask = useCallback(async (id: string, status: Status) => {
    const task = state.tasks.find(t => t.id === id)
    if (!task) return
    const data = await api.tasks.update(id, { ...task, status } as unknown as Record<string, unknown>)
    dispatch({ type: 'UPDATED', task: mapTaskKeys(data.task as unknown as Record<string, unknown>) })
  }, [state.tasks])

  return (
    <TaskContext value={{ tasks: state.tasks, loaded: state.loaded, error: state.error, addTask, updateTask, deleteTask, moveTask }}>
      {children}
    </TaskContext>
  )
}

export function useTasks() {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTasks must be used within a TaskProvider')
  return ctx
}
