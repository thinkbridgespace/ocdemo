const BASE = '/api'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      request<{ token: string; user: { id: string; username: string } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
  },
  tasks: {
    list: () => request<{ tasks: import('../types/task').Task[] }>('/tasks'),
    create: (task: Record<string, unknown>) =>
      request<{ task: import('../types/task').Task }>('/tasks', {
        method: 'POST',
        body: JSON.stringify(task),
      }),
    update: (id: string, task: Record<string, unknown>) =>
      request<{ task: import('../types/task').Task }>(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(task),
      }),
    delete: (id: string) =>
      request<{ deleted: boolean }>(`/tasks/${id}`, { method: 'DELETE' }),
  },
  search: {
    query: (q: string) =>
      request<{ tasks: import('../types/task').Task[] }>(`/search?q=${encodeURIComponent(q)}`),
  },
  knowledge: {
    list: () =>
      request<{ tasks: import('../types/task').Task[]; summary: { total: number; byStatus: Record<string, number>; byPriority: Record<string, number>; overdue: number } }>('/knowledge'),
    summary: () =>
      request<{ total: number; byStatus: Record<string, number>; byPriority: Record<string, number>; overdue: number }>('/knowledge/summary'),
  },
}
