import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'
import AuthPage from './pages/AuthPage'
import PartsDashboard from './components/PartsDashboard'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Get current user
    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (data?.user) setUser(data.user)
    }

    fetchUser()

    // Listen for auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  // If not authenticated, show login/signup
  if (!user) return <AuthPage onAuth={setUser} />

  // Authenticated view
  return (
    <div style={{ padding: '20px' }}>
      <h1>IYOD AVIATION</h1>
      <p>Welcome, {user.email}</p>
      <button onClick={handleLogout}>Log Out</button>

      <hr />

      {/* Parts management component */}
      <PartsDashboard />
    </div>
  )
}

export default App
