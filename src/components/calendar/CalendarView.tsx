import { useMemo, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { DateSelectArg, EventClickArg } from '@fullcalendar/core'
import { useTasks } from '../../hooks/useTasks'
import type { Task, Status } from '../../types/task'
import TaskForm from '../todo/TaskForm'

const statusColors: Record<string, string> = {
  backlog: '#9ca3af',
  'in-progress': '#3b82f6',
  done: '#22c55e',
}

export default function CalendarView() {
  const { tasks, addTask, updateTask } = useTasks()
  const [showForm, setShowForm] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')
  const [editing, setEditing] = useState<Task | null>(null)

  const events = useMemo(
    () =>
      tasks
        .filter(t => t.dueDate)
        .map(t => ({
          id: t.id,
          title: t.title,
          start: t.dueDate,
          backgroundColor: statusColors[t.status],
          borderColor: statusColors[t.status],
          textColor: '#fff',
          extendedProps: { task: t },
        })),
    [tasks],
  )

  const handleDateSelect = (info: DateSelectArg) => {
    setSelectedDate(info.startStr)
    setShowForm(true)
  }

  const handleEventClick = (info: EventClickArg) => {
    const task = info.event.extendedProps.task as Task | undefined
    if (task) setEditing(task)
  }

  const handleEventDrop = async (info: { event: { id: string; startStr: string } }) => {
    const task = tasks.find(t => t.id === info.event.id)
    if (task) {
      await updateTask({ ...task, dueDate: info.event.startStr })
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Calendar</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          selectable
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          editable
          height="auto"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,dayGridWeek',
          }}
        />
      </div>

      {showForm && (
        <TaskForm
          onSubmit={data => {
            addTask({
              ...data,
              status: data.status as Status,
              dueDate: data.dueDate || selectedDate,
            } as Parameters<typeof addTask>[0])
            setShowForm(false)
          }}
          onClose={() => setShowForm(false)}
        />
      )}

      {editing && (
        <TaskForm
          task={editing}
          onSubmit={data => {
            updateTask({ ...editing, ...data })
            setEditing(null)
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
