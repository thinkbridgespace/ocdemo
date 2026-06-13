import { useState } from 'react'
import type { View } from '../../types/task'
import { TaskProvider } from '../../context/TaskContext'
import Sidebar from './Sidebar'
import TaskListView from '../todo/TaskListView'
import CalendarView from '../calendar/CalendarView'
import KanbanBoard from '../kanban/KanbanBoard'

export default function AppShell() {
  const [view, setView] = useState<View>('list')

  return (
    <TaskProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar view={view} onViewChange={setView} />
        <main className="flex-1 overflow-auto p-6">
          {view === 'list' && <TaskListView />}
          {view === 'calendar' && <CalendarView />}
          {view === 'kanban' && <KanbanBoard />}
        </main>
      </div>
    </TaskProvider>
  )
}
