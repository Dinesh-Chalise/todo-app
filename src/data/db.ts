import Dexie, { type EntityTable } from 'dexie'

export interface User {
  id: string
  full_name: string
  nickname: string
}

export interface Project {
  id: string
  name: string
}

export interface Task {
  id: string
  project_id: string
  created_by: string
  assigned_to?: string
  type: 'task' | 'event'
  title: string
  notes?: string
  due_at?: number
  priority: 'low' | 'medium' | 'high'
  completed_at?: number
  created_at: number
  updated_at: number
}

export interface Attachment {
  id: string
  task_id: string
  file_name: string
  file_type: string
  size: number
  data: Blob
}

const db = new Dexie('TodoAppDB') as Dexie & {
  users: EntityTable<User, 'id'>
  projects: EntityTable<Project, 'id'>
  tasks: EntityTable<Task, 'id'>
  attachments: EntityTable<Attachment, 'id'>
}

db.version(1).stores({
  users: 'id',
  projects: 'id',
  tasks: 'id, project_id, due_at, completed_at',
  attachments: 'id, task_id',
})

export { db }
