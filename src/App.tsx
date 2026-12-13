import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import NameScreen from './pages/NameScreen'
import { getUser } from './data/user'

function App() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(false)

  useEffect(() => {
    getUser().then((u) => {
      setUser(!!u)
      setLoading(false)
    })
  }, [])

  if (loading) return <div>Loading...</div>

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={user ? <Home /> : <Navigate to="/welcome" />} />
        <Route path="/welcome" element={user ? <Navigate to="/" /> : <NameScreen />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
