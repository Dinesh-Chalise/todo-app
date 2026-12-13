import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getUser } from '../data/user'
import { getTasks, deleteTask, toggleTaskComplete } from '../data/task'
import { type Task } from '../data/db'

type CategoryKey = 'upcoming' | 'overdue' | 'completed'

interface TaskWithCategory extends Task {
  category: CategoryKey
}

function useTaskCategories(tasks: Task[], now: Date) {
  return tasks.map((task): TaskWithCategory => {
    const due = task.due_at ? new Date(task.due_at) : null
    let category: CategoryKey = 'upcoming'

    if (task.completed_at) {
      category = 'completed'
    } else if (due && due < now) {
      category = 'overdue'
    } else {
      category = 'upcoming'
    }

    return { ...task, category }
  })
}

export default function Home() {
  const [nickname, setNickname] = useState<string>('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [category, setCategory] = useState<CategoryKey>('upcoming')

  const loadData = () => {
    getUser().then((u) => u && setNickname(u.nickname))
    getTasks().then(setTasks)
  }

  useEffect(() => {
    loadData()
  }, [])

  // Refresh data every minute
  useEffect(() => {
    const timer = setInterval(() => {
      loadData()
    }, 60_000)
    return () => clearInterval(timer)
  }, [])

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

  const categorizedTasks = useTaskCategories(tasks, new Date())

  // Filter tasks by selected category
  const filteredTasks = categorizedTasks.filter(
    (task) => task.category === category
  )

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Hello, {nickname}!</h1>
        <Link to="/tasks/new" className="bg-blue-500 text-white px-4 py-2 rounded">
          + New Task
        </Link>
      </div>

      {/* Category filter buttons */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setCategory('upcoming')}
          className={`px-4 py-2 rounded ${
            category === 'upcoming' ? 'bg-blue-100 text-blue-800' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setCategory('overdue')}
          className={`px-4 py-2 rounded ${
            category === 'overdue' ? 'bg-red-100 text-red-800' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Overdue
        </button>
        <button
          onClick={() => setCategory('completed')}
          className={`px-4 py-2 rounded ${
            category === 'completed' ? 'bg-gray-100 text-gray-800' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Completed
        </button>
      </div>

      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <p className="text-gray-500">No tasks in this category. Create one!</p>
        ) : (
          filteredTasks.map((task) => (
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
