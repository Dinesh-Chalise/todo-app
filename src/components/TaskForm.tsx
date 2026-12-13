import { useState, useEffect, useRef } from 'react'
import { db, type Project } from '../data/db'

interface TaskFormProps {
  initialValues?: {
    title: string
    notes?: string
    type: 'task' | 'event'
    due_at?: string
    priority: 'low' | 'medium' | 'high'
    project_id?: string
  }
  onSubmit: (values: {
    title: string
    notes?: string
    type: 'task' | 'event'
    due_at?: number
    priority: 'low' | 'medium' | 'high'
    project_id: string
    file?: File | null
  }) => void
  submitLabel?: string
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Web Speech API types for TypeScript
type RecognitionResult = {
  0: { transcript: string; isFinal: boolean }
  length: 1
}

type RecognitionResults = RecognitionResult[]

export default function TaskForm({ initialValues, onSubmit, submitLabel = 'Save' }: TaskFormProps) {
  const [title, setTitle] = useState(initialValues?.title || '')
  const [notes, setNotes] = useState(initialValues?.notes || '')
  const [type, setType] = useState<'task' | 'event'>(initialValues?.type || 'task')
  const [dueAt, setDueAt] = useState(initialValues?.due_at || '')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(initialValues?.priority || 'medium')
  const [projectId, setProjectId] = useState(initialValues?.project_id || '')
  const [projects, setProjects] = useState<Project[]>([])
  const [file, setFile] = useState<File | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const [voice, setVoice] = useState<{ isListening: boolean; transcript: string }>({
    isListening: false,
    transcript: '',
  })

  useEffect(() => {
    db.projects.toArray().then((projs) => {
      setProjects(projs)
      if (projs.length > 0 && !projectId) {
        setProjectId(projs[0].id)
      }
    })
  }, [projectId])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title: title.trim(),
      notes: notes.trim() || undefined,
      type,
      due_at: dueAt ? new Date(dueAt).getTime() : undefined,
      priority,
      project_id: projectId || (projects[0] ? projects[0].id : ''),
    })
  }

  const startVoiceRecognition = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onresult = (event: { results: RecognitionResults }) => {
      const transcript = event.results[event.results.length - 1][0].transcript
      setVoice(prev => ({ ...prev, transcript, isListening: true }))
    }

    recognition.onerror = (event: { error: string }) => {
      console.error('Speech recognition error:', event.error)
      setVoice(prev => ({ ...prev, isListening: false }))
    }

    recognition.onend = () => {
      setVoice(prev => ({ ...prev, isListening: false }))
    }

    recognition.start()
  }

  const stopVoiceRecognition = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.stop()
    }
    setVoice(prev => ({ ...prev, isListening: false, transcript: '' }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto p-4">
      <div>
        <label className="block text-sm font-medium">Title *</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border p-2 rounded"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full border p-2 rounded"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as 'task' | 'event')}
          className="w-full border p-2 rounded"
        >
          <option value="task">Task</option>
          <option value="event">Event</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">Due Date & Time</label>
        <input
          type="datetime-local"
          value={dueAt}
          onChange={(e) => setDueAt(e.target.value)}
          className="w-full border p-2 rounded"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Priority</label>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
          className="w-full border p-2 rounded"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">Project</label>
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="w-full border p-2 rounded"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">Attach File</label>
        <input
          type="file"
          accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.slides,.zip"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full border p-2 rounded"
          style={{ display: 'none' }}
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="w-full border p-2 rounded text-sm text-blue-600 hover:text-blue-800 cursor-pointer"
        >
          Browse... or drag file here
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.slides,.zip"
          style={{ display: 'none' }}
        />
        {file && (
          <div className="mt-2 text-xs text-gray-500">
            {file.name}: {formatFileSize(file.size)}
            <button
              type="button"
              onClick={() => setFile(null)}
              className="ml-2 text-xs font-medium text-red-600 underline"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {voice.isListening && (
        <div>
          <button
            type="button"
            onClick={stopVoiceRecognition}
            className="w-full border p-2 rounded text-sm text-red-600 hover:text-red-800 cursor-pointer"
          >
            Stop Listening
          </button>
          <p className="mt-2 text-xs text-gray-500">Listening...</p>
        </div>
      )}

      {!voice.isListening && voice.transcript && (
        <p className="mt-2 text-xs text-gray-500">
          Heard: {voice.transcript}
        </p>
      )}

      <button
        type="button"
        onClick={voice.isListening ? undefined : startVoiceRecognition}
        className="w-full border p-2 rounded text-sm text-green-600 hover:text-green-800 cursor-pointer"
        disabled={voice.isListening}
      >
        {voice.isListening ? 'Listening...' : 'Speak...'}
      </button>

      <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">
        {submitLabel}
      </button>
    </form>
  )
}