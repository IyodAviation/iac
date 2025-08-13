import { useState } from 'react'
import { signIn, signUp } from '../services/authService'

function AuthPage({ onAuth }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const action = isSignUp ? signUp : signIn
    const { user, error } = await action(email, password)

    if (error) {
      setError(error.message)
    } else {
      onAuth(user)
    }
  }

  return (
    <div>
      <h2>{isSignUp ? 'Sign Up' : 'Log In'}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <br />
        <button type="submit">{isSignUp ? 'Sign Up' : 'Log In'}</button>
        <br />
        <button type="button" onClick={() => setIsSignUp(!isSignUp)}>
          {isSignUp ? 'Have an account? Log In' : 'No account? Sign Up'}
        </button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}

export default AuthPage
