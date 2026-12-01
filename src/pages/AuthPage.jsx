import { useState } from 'react'
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../firebase'
import { saveProfile } from '../roomApi'

// Turn Firebase error codes into simple messages
function niceError(err) {
  const code = err?.code || ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'Wrong email or password.'
  if (code.includes('email-already-in-use')) return 'This email already has an account. Log in instead.'
  if (code.includes('weak-password')) return 'Password must be at least 6 characters.'
  if (code.includes('invalid-email')) return 'Please type a valid email.'
  if (code.includes('popup-closed')) return 'Google sign-in was closed. Try again.'
  if (code.includes('unauthorized-domain')) return 'This website is not added in Firebase → Authentication → Settings → Authorized domains.'
  return err?.message || 'Something went wrong. Try again.'
}

export default function AuthPage() {
  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    setError('')
    if (mode === 'signup' && !name.trim()) return setError('Please type your name.')
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
        await updateProfile(user, { displayName: name.trim() })
        await saveProfile(user.uid, { name: name.trim(), email: user.email })
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password)
      }
    } catch (err) {
      setError(niceError(err))
    }
    setBusy(false)
  }

  async function google() {
    setError('')
    try {
      const { user } = await signInWithPopup(auth, googleProvider)
      await saveProfile(user.uid, { name: user.displayName || 'Me', email: user.email })
    } catch (err) {
      setError(niceError(err))
    }
  }

  return (
    <div className="min-h-screen max-w-md mx-auto px-4 flex flex-col justify-center gap-6 py-10">
      {/* Brand */}
      <div className="flex flex-col items-center text-center gap-3">
        <div className="w-16 h-16 rounded-2xl bg-primary text-white flex items-center justify-center font-head font-bold text-3xl shadow-md">
          K
        </div>
        <div>
          <h1 className="font-head font-bold text-3xl text-primary">Kootu</h1>
          <p className="text-sm text-on-surface-variant">Shared room life, sorted.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-surface-high p-1 rounded-xl flex gap-1">
        {[['login', 'Log in'], ['signup', 'Sign up']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => { setMode(id); setError('') }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium ${
              mode === id ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="card flex flex-col gap-4">
        {mode === 'signup' && (
          <div>
            <label className="label" htmlFor="name">Your name</label>
            <input id="name" className="input" placeholder="e.g. Akhil" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" placeholder="you@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="input"
            placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        </div>

        {error && <p className="text-sm text-error">{error}</p>}

        <button type="button" onClick={submit} disabled={busy} className="btn-primary disabled:opacity-60">
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
        </button>

        <div className="flex items-center gap-3 text-xs text-outline">
          <span className="flex-1 h-px bg-surface-high" /> or <span className="flex-1 h-px bg-surface-high" />
        </div>

        <button type="button" onClick={google} className="btn-light flex items-center justify-center gap-2">
          <span className="font-bold text-secondary">G</span> Continue with Google
        </button>
      </div>
    </div>
  )
}
