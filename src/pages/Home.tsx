import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getUser } from '../data/user'
import { getTasks, deleteTask, toggleTaskComplete } from '../data/task'
import { db, type Task } from '../data/db'

export default function Home() {
  const [nickname, setNickname] = useState<string>('')
  const [tasks, setTasks] = useState<Task[]>([])

  const loadData = () => {
    getUser().then((u) => u && setNickname(u.nickname))
    getTasks().then(setTasks)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleExport = async () => {
    const data = await db.tasks.toArray()
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'todo-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string)
        await db.tasks.bulkAdd(json)
        loadData()
      } catch {
        alert('Failed to import data')
      }
    }
    reader.readAsText(file)
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id)
      loadData()
    }
  }

  const handleToggle = async (id: string, currentStatus: boolean) => {
    await toggleTaskComplete(id, !currentStatus)
    loadData()
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Hello, {nickname}!</h1>
        <div className="space-x-2">
          <input type="file" id="import" className="hidden" onChange={handleImport} accept=".json" />
          <label htmlFor="import" className="bg-gray-100 border px-4 py-2 rounded cursor-pointer">
            Import
          </label>
          <button onClick={handleExport} className="bg-gray-100 border px-4 py-2 rounded cursor-pointer">
            Export
          </button>
          <Link to="/calendar" className="bg-gray-100 border px-4 py-2 rounded">
            Calendar
          </Link>
          <Link to="/tasks/new" className="bg-blue-500 text-white px-4 py-2 rounded">
            + New Task
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 ? (
          <p className="text-gray-500">No tasks yet. Create one!</p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`border p-4 rounded flex justify-between items-center ${
                task.completed_at ? 'bg-gray-50 line-through text-gray-400' : ''
              }`}
            >
              <div>
                <h3 className="font-bold">{task.title}</h3>
                {task.notes && <p className="text-sm">{task.notes}</p>}
                <div className="text-xs text-gray-500 space-x-2 mt-1">
                  <span>Priority: {task.priority}</span>
                  <span>Type: {task.type}</span>
                  {task.due_at && <span>Due: {new Date(task.due_at).toLocaleString()}</span>}
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleToggle(task.id, !!task.completed_at)}
                  className="text-sm border px-2 py-1 rounded"
                >
                  {task.completed_at ? 'Undo' : 'Complete'}
                </button>
                <Link
                  to={`/tasks/${task.id}/edit`}
                  className="text-sm border px-2 py-1 rounded bg-gray-100"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="text-sm border border-red-500 text-red-500 px-2 py-1 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
