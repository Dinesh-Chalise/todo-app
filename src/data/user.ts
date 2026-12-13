import { db, type User } from '../data/db'

export async function getUser(): Promise<User | undefined> {
  return await db.users.limit(1).first()
}

export async function createUser(full_name: string, nickname: string): Promise<string> {
  const id = crypto.randomUUID()
  await db.users.add({ id, full_name, nickname })

  // Create default "Personal" project
  await db.projects.add({ id: crypto.randomUUID(), name: 'Personal' })

  return id
}
