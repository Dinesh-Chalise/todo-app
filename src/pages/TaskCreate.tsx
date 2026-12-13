import { useNavigate } from 'react-router-dom'
import TaskForm from '../components/TaskForm'

export default function TaskCreate() {
  const navigate = useNavigate()

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-4">Create Task / Event</h1>
      <TaskForm onSubmit={() => navigate('/')} submitLabel="Create" />
    </div>
  )
}
