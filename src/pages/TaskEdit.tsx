import { useNavigate } from 'react-router-dom'
import TaskForm from '../components/TaskForm'

export default function TaskEdit() {
  const navigate = useNavigate()

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-4">Edit Task / Event</h1>
      <TaskForm initialValues={{ title: '', notes: '', type: 'task', due_at: '', priority: 'medium', project_id: '' }} onSubmit={() => navigate('/')} submitLabel="Update" />
    </div>
  )
}
