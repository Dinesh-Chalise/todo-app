import { useNavigate } from 'react-router-dom'
import TaskForm from '../components/TaskForm'
import { addTask } from '../data/task'

export default function TaskCreate() {
  const navigate = useNavigate()

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-4">Create Task / Event</h1>
      <TaskForm
        onSubmit={async (values) => {
          const taskId = await addTask({
            title: values.title,
            notes: values.notes,
            type: values.type,
            due_at: values.due_at,
            priority: values.priority,
            project_id: values.project_id,
            created_by: '',
          })
          navigate(`/tasks/${taskId}`)
        }}
        submitLabel="Create"
      />
    </div>
  )
}
