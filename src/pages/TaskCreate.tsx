import { useNavigate } from 'react-router-dom'
import TaskForm from '../components/TaskForm'
import { addTask } from '../data/task'

export default function TaskCreate() {
  const navigate = useNavigate()

  const handleCreate = async (values: {
    title: string
    notes?: string
    type: 'task' | 'event'
    due_at?: number
    priority: 'low' | 'medium' | 'high'
    project_id: string
  }) => {
    await addTask({
      ...values,
      created_by: 'current-user',
    })
    navigate('/')
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-4">Create Task / Event</h1>
      <TaskForm onSubmit={handleCreate} submitLabel="Create" />
    </div>
  )
}
