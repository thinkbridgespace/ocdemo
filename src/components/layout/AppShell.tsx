import { useState } from 'react'
import type { View } from '../../types/task'
import { TaskProvider } from '../../context/TaskContext'
import { useAuth } from '../../context/AuthContext'
import Sidebar from './Sidebar'
import TaskListView from '../todo/TaskListView'
import CalendarView from '../calendar/CalendarView'
import KanbanBoard from '../kanban/KanbanBoard'
import SearchView from '../search/SearchView'

export default function AppShell() {
  const [view, setView] = useState<View>('kanban')
  const { user } = useAuth()

  return (
    <TaskProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar view={view} onViewChange={setView} />
        <main className="flex-1 overflow-auto p-6">
          <div className="flex items-center justify-end gap-3 mb-4">
            <span className="text-sm text-gray-500">{user?.username}</span>
          </div>
          {view === 'list' && <TaskListView />}
          {view === 'calendar' && <CalendarView />}
          {view === 'kanban' && <KanbanBoard />}
          {view === 'search' && <SearchView />}
        </main>
      </div>
    </TaskProvider>
  )
}
