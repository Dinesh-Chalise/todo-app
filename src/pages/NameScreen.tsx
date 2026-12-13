import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUser } from '../data/user'

export default function NameScreen() {
  const [fullName, setFullName] = useState('')
  const [nickname, setNickname] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (fullName && nickname) {
      await createUser(fullName, nickname)
      navigate('/')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <h2 className="text-xl font-bold">Welcome! Please identify yourself</h2>
        <input
          required
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full border p-2"
        />
        <input
          required
          placeholder="Nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          className="w-full border p-2"
        />
        <button type="submit" className="w-full bg-blue-500 p-2 text-white">
          Continue
        </button>
      </form>
    </div>
  )
}
