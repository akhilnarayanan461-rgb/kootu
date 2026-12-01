import { useState } from 'react'
import { CURRENCIES } from '../data'
import { createRoom, joinRoom } from '../roomApi'

// Shown after login when the person is not in a room yet
export default function RoomSetup({ user, onDone, logout }) {
  const [tab, setTab] = useState('join')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [code, setCode] = useState('')
  const [place, setPlace] = useState('')
  const [roomNo, setRoomNo] = useState('')
  const [currency, setCurrency] = useState('AED')

  const fullName = [place.trim(), roomNo.trim()].filter(Boolean).join(' ')

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      const roomId = await action()
      onDone(roomId)
    } catch (err) {
      setError(err?.code === 'permission-denied' ? 'Could not join this room. Check the code.' : err.message)
    }
    setBusy(false)
  }

  function join() {
    if (!code.trim()) return setError('Please type the room code.')
    run(() => joinRoom(user, code))
  }

  function create() {
    if (!place.trim()) return setError('Please type the place or building name.')
    run(() => createRoom(user, { place: place.trim(), roomNo: roomNo.trim(), currency }))
  }

  return (
    <div className="min-h-screen max-w-md mx-auto px-4 flex flex-col justify-center gap-6 py-10">
      <div>
        <h1 className="font-head font-bold text-2xl">Hi, {user.name} 👋</h1>
        <p className="text-sm text-on-surface-variant">Join your roommates or create a new room.</p>
      </div>

      <div className="bg-surface-high p-1 rounded-xl flex gap-1">
        {[['join', 'Join room'], ['create', 'Create room']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => { setTab(id); setError('') }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium ${
              tab === id ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'join' && (
        <div className="card flex flex-col gap-4">
          <div>
            <label className="label" htmlFor="code">Room code</label>
            <input
              id="code"
              className="input uppercase tracking-widest font-mono"
              placeholder="Ask your room admin"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-error">{error}</p>}
          <button type="button" onClick={join} disabled={busy} className="btn-primary disabled:opacity-60">
            {busy ? 'Joining…' : 'Join room'}
          </button>
        </div>
      )}

      {tab === 'create' && (
        <div className="card flex flex-col gap-4">
          <div>
            <label className="label" htmlFor="place">Place / building name</label>
            <input id="place" className="input" placeholder="e.g. Discovery Gardens" value={place} onChange={(e) => setPlace(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="roomno">Room / flat number</label>
            <input id="roomno" className="input" placeholder="e.g. 410" value={roomNo} onChange={(e) => setRoomNo(e.target.value)} />
          </div>

          <div className="bg-mint/40 rounded-xl p-3 flex items-center gap-2 text-primary">
            <span className="icon icon-fill">apartment</span>
            <span className="font-head font-semibold">{fullName || 'Your room name'}</span>
          </div>

          <div>
            <label className="label" htmlFor="cur">Currency</label>
            <select id="cur" className="input" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {Object.entries(CURRENCIES).map(([c, info]) => (
                <option key={c} value={c}>{info.flag} {c} – {info.name}</option>
              ))}
            </select>
          </div>
          {error && <p className="text-sm text-error">{error}</p>}
          <button type="button" onClick={create} disabled={busy} className="btn-primary disabled:opacity-60">
            {busy ? 'Creating…' : 'Create room'}
          </button>
          <p className="text-xs text-outline">You become the room admin and get a code to share with your roommates.</p>
        </div>
      )}

      <button onClick={logout} className="text-sm text-on-surface-variant underline">Log out</button>
    </div>
  )
}
