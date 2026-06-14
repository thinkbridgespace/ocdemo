import { useState, useEffect, useCallback } from 'react'
import { api } from '../../lib/api'
import type { Task, Status } from '../../types/task'

export default function SearchView() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return }
    setLoading(true)
    try {
      const data = await api.search.query(q)
      setResults(data.tasks)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 300)
    return () => clearTimeout(timer)
  }, [query, doSearch])

  const statusLabel = (s: Status) => s === 'in-progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4">
      <h2 className="text-2xl font-bold text-gray-800">Search Tasks</h2>

      <input
        className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        placeholder="Search by title or description..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        autoFocus
      />

      {loading && <p className="text-sm text-gray-400">Searching...</p>}

      {!loading && query && results.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No tasks match your search.</p>
      )}

      <div className="flex flex-col gap-2">
        {results.map(task => (
          <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-medium text-gray-800">{task.title}</h3>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                task.priority === 'high' ? 'bg-red-100 text-red-700'
                : task.priority === 'medium' ? 'bg-amber-100 text-amber-700'
                : 'bg-gray-100 text-gray-600'
              }`}>
                {task.priority}
              </span>
            </div>
            {task.description && (
              <p className="text-xs text-gray-500 mt-1">{task.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-400">
              <span className={`px-1.5 py-0.5 rounded ${
                task.status === 'done' ? 'bg-green-100 text-green-700'
                : task.status === 'in-progress' ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600'
              }`}>
                {statusLabel(task.status)}
              </span>
              {task.dueDate && (
                <span>{new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
