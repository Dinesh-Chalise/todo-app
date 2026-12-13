import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import TaskForm from '../components/TaskForm'
import { type Task } from '../data/db'
import { updateTask, getTask } from '../data/task'

export default function TaskEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  // Load task data when component mounts or id changes
  const [task, setTask] = useState<Task | null>(null)

  useEffect(() => {
    if (id) {
      getTask(id).then((t) => setTask(t ?? null))
    }
  }, [id])

  const handleSubmit = async (values: {
    title: string
    notes?: string
    type: 'task' | 'event'
    due_at?: number
    priority: 'low' | 'medium' | 'high'
    project_id: string
  }) => {
    if (!id || !task) return

    await updateTask(id, {
      title: values.title,
      notes: values.notes,
      type: values.type,
      due_at: values.due_at,
      priority: values.priority,
      project_id: values.project_id,
      completed_at: task.completed_at,
    })
    navigate('/')
  }

  if (!id || !task) {
    return <div>Task not found</div>
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-4">Edit Task / Event</h1>
      <TaskForm
        initialValues={
          task ? {
            title: task.title,
            notes: task.notes,
            type: task.type,
            due_at: task.due_at ? new Date(task.due_at).toISOString().slice(0, 16) : '',
            priority: task.priority,
            project_id: task.project_id,
          } : {
            title: '',
            notes: '',
            type: 'task',
            due_at: '',
            priority: 'medium',
            project_id: '',
          }
        }
        onSubmit={handleSubmit}
        submitLabel="Update"
      />
    </div>
  )
}
