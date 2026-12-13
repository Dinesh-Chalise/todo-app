import { useEffect, useState } from 'react'
import { getUser } from '../data/user'

export default function Home() {
  const [nickname, setNickname] = useState<string>('')

  useEffect(() => {
    getUser().then((u) => u && setNickname(u.nickname))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Hello, {nickname}!</h1>
      <p className="mt-4">Todo App - Coming Soon</p>
    </div>
  )
}
