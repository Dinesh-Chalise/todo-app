import { db, type Task } from './db'

export async function getTasks(): Promise<Task[]> {
  return await db.tasks.toArray()
}

export async function getTask(id: string): Promise<Task | undefined> {
  return await db.tasks.get(id)
}

export async function addTask(data: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
  const id = crypto.randomUUID()
  const now = Date.now()
  const newTask: Task = {
    ...data,
    id,
    created_at: now,
    updated_at: now,
  }
  await db.tasks.add(newTask)
  return id
}

export async function updateTask(id: string, data: Partial<Task>): Promise<void> {
  const now = Date.now()
  await db.tasks.update(id, {
    ...data,
    updated_at: now,
  })
}

export async function deleteTask(id: string): Promise<void> {
  await db.tasks.delete(id)
}

export async function toggleTaskComplete(id: string, completed: boolean): Promise<void> {
  const now = Date.now()
  await db.tasks.update(id, {
    completed_at: completed ? now : undefined,
    updated_at: now,
  })
}
