export type View = 'list' | 'calendar' | 'kanban' | 'search'

export type Status = 'backlog' | 'in-progress' | 'done'

export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description: string
  status: Status
  priority: Priority
  dueDate: string
  createdAt: string
  updatedAt: string
}
