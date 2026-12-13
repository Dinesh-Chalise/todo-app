import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTasks } from '../data/task'
import { type Task } from '../data/db'

type CalendarView = 'month' | 'week' | 'day'

export default function Calendar() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<CalendarView>('month')

  useEffect(() => {
    getTasks().then(setTasks)
  }, [])

  // Filter tasks with due dates
  const timedTasks = tasks.filter((t) => t.due_at)

  const prevPeriod = () => {
    const next = new Date(currentDate)
    if (view === 'month') next.setMonth(next.getMonth() - 1)
    else if (view === 'week') next.setDate(next.getDate() - 7)
    else next.setDate(next.getDate() - 1)
    setCurrentDate(next)
  }

  const nextPeriod = () => {
    const next = new Date(currentDate)
    if (view === 'month') next.setMonth(next.getMonth() + 1)
    else if (view === 'week') next.setDate(next.getDate() + 7)
    else next.setDate(next.getDate() + 1)
    setCurrentDate(next)
  }

  // Format title depending on view
  const getHeaderTitle = () => {
    if (view === 'month') {
      return currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    }
    if (view === 'week') {
      const start = new Date(currentDate)
      start.setDate(start.getDate() - start.getDay())
      const end = new Date(start)
      end.setDate(end.getDate() + 6)
      return `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
    }
    return currentDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  }

  // Render Month View
  const renderMonthView = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const days = []
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="border p-2 bg-gray-50 h-24" />)
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayDate = new Date(year, month, day)
      const dayTasks = timedTasks.filter((t) => {
        if (!t.due_at) return false
        const d = new Date(t.due_at)
        return (
          d.getFullYear() === year &&
          d.getMonth() === month &&
          d.getDate() === day
        )
      })

      const isToday =
        new Date().toDateString() === dayDate.toDateString()

      days.push(
        <div
          key={day}
          className={`border p-2 h-24 overflow-y-auto ${
            isToday ? 'bg-blue-50 font-semibold' : ''
          }`}
        >
          <div className="text-xs text-gray-500 mb-1">{day}</div>
          <div className="space-y-1">
            {dayTasks.map((t) => (
              <div
                key={t.id}
                className={`text-xs p-1 rounded truncate ${
                  t.completed_at ? 'line-through bg-gray-100 text-gray-400' : 'bg-blue-100 text-blue-800'
                }`}
                title={t.title}
              >
                {t.title}
              </div>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-7 gap-px border bg-gray-200">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="bg-gray-100 p-2 text-center text-xs font-semibold">
            {d}
          </div>
        ))}
        {days}
      </div>
    )
  }

  // Render Day View
  const renderDayView = () => {
    const dayTasks = timedTasks.filter((t) => {
      if (!t.due_at) return false
      const d = new Date(t.due_at)
      return d.toDateString() === currentDate.toDateString()
    })

    return (
      <div className="border rounded divide-y">
        {dayTasks.length === 0 ? (
          <div className="p-4 text-center text-gray-500">No tasks or events due today.</div>
        ) : (
          dayTasks.map((t) => (
            <div key={t.id} className="p-4 flex justify-between items-center">
              <div>
                <h4 className={`font-semibold ${t.completed_at ? 'line-through text-gray-400' : ''}`}>
                  {t.title}
                </h4>
                {t.notes && <p className="text-sm text-gray-600">{t.notes}</p>}
                <span className="text-xs text-gray-500">
                  {t.due_at ? new Date(t.due_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
              </div>
              <span className={`text-xs px-2 py-1 rounded ${
                t.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
              }`}>
                {t.priority}
              </span>
            </div>
          ))
        )}
      </div>
    )
  }

  // Render Week View
  const renderWeekView = () => {
    const start = new Date(currentDate)
    start.setDate(start.getDate() - start.getDay())

    const weekDays = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      const dayTasks = timedTasks.filter((t) => {
        if (!t.due_at) return false
        return new Date(t.due_at).toDateString() === d.toDateString()
      })

      weekDays.push(
        <div key={i} className="border p-2 min-h-32">
          <div className="text-xs font-semibold mb-2">
            {d.toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' })}
          </div>
          <div className="space-y-1">
            {dayTasks.map((t) => (
              <div
                key={t.id}
                className={`text-xs p-1 rounded truncate ${
                  t.completed_at ? 'line-through bg-gray-100 text-gray-400' : 'bg-blue-100 text-blue-800'
                }`}
                title={t.title}
              >
                {t.title}
              </div>
            ))}
          </div>
        </div>
      )
    }

    return <div className="grid grid-cols-7 gap-2">{weekDays}</div>
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <Link to="/" className="text-blue-500 hover:underline">
            &larr; Back to Tasks
          </Link>
          <h1 className="text-2xl font-bold">{getHeaderTitle()}</h1>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={prevPeriod}
            className="border px-3 py-1 rounded hover:bg-gray-50"
          >
            &lt;
          </button>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="border px-3 py-1 rounded hover:bg-gray-50"
          >
            Today
          </button>
          <button
            onClick={nextPeriod}
            className="border px-3 py-1 rounded hover:bg-gray-50"
          >
            &gt;
          </button>
        </div>
      </div>

      <div className="flex space-x-2 mb-4">
        {(['month', 'week', 'day'] as CalendarView[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded text-sm capitalize ${
              view === v ? 'bg-blue-500 text-white' : 'border bg-white text-gray-700'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {view === 'month' && renderMonthView()}
      {view === 'week' && renderWeekView()}
      {view === 'day' && renderDayView()}
    </div>
  )
}