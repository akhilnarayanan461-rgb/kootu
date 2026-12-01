import { useState, useEffect, useRef } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import { normalizeJob } from './data'
import { onSnapshot } from 'firebase/firestore'
import { userRef, saveProfile, listenRoom, listenExpenses, saveChange } from './roomApi'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Dashboard from './pages/Dashboard'
import Expenses from './pages/Expenses'
import AddExpense from './pages/AddExpense'
import Jobs from './pages/Jobs'
import Room from './pages/Room'
import AuthPage from './pages/AuthPage'
import RoomSetup from './pages/RoomSetup'

function Loading({ text = 'Loading…' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-on-surface-variant">
      <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-head font-bold text-2xl animate-pulse">
        K
      </div>
      <p className="text-sm">{text}</p>
    </div>
  )
}

export default function App() {
  const [authUser, setAuthUser] = useState(undefined) // undefined = still checking
  const [profile, setProfile] = useState(null)        // { name, email, roomId }
  const [room, setRoom] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [page, setPage] = useState('home')
  const [error, setError] = useState('')

  // 1. Who is logged in?
  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setAuthUser(user)
      setRoom(null)
      if (!user) setProfile(null)
    })
  }, [])

  // 1b. My profile (name + which room I'm in), kept live
  useEffect(() => {
    if (!authUser) return
    return onSnapshot(
      userRef(authUser.uid),
      (snap) => setProfile(snap.exists() ? snap.data() : { name: authUser.displayName || 'Me', email: authUser.email }),
      (e) => setError(e.message)
    )
  }, [authUser])

  const roomId = profile?.roomId

  // 2. Listen to my room and its expenses (live updates from every phone)
  useEffect(() => {
    if (!roomId) return
    const stopRoom = listenRoom(roomId, setRoom, (e) => setError(e.message))
    const stopExpenses = listenExpenses(roomId, setExpenses, (e) => setError(e.message))
    return () => {
      stopRoom()
      stopExpenses()
    }
  }, [roomId])

  // The same "data" shape the pages already use
  const data = room && {
    room: { name: room.name, place: room.place, roomNo: room.roomNo, code: room.code, currency: room.currency, memberIds: room.memberIds, adminId: room.adminId },
    members: room.members || [],
    categories: room.categories || [],
    jobs: (room.jobs || []).map((j) => normalizeJob(j, room.members || [])),
    expenses,
  }

  const dataRef = useRef(data)
  dataRef.current = data

  // Pages call update('expenses', newList) etc. – we save it to Firestore
  function update(key, value) {
    saveChange(roomId, key, value, dataRef.current, authUser.uid).catch((e) => setError(e.message))
  }

  function logout() {
    setPage('home')
    signOut(auth)
  }

  function roomReady(newRoomId) {
    setProfile((p) => ({ ...p, roomId: newRoomId }))
  }

  // ----- Screens -----
  if (authUser === undefined) return <Loading />
  if (!authUser) return <AuthPage />
  if (!profile) return <Loading />

  const me = { uid: authUser.uid, name: profile.name || authUser.displayName || 'Me' }

  if (!roomId) return <RoomSetup user={me} onDone={roomReady} logout={logout} />

  if (error && !room) {
    return (
      <div className="min-h-screen max-w-md mx-auto px-4 flex flex-col justify-center gap-4 text-center">
        <p className="text-error text-sm">Could not open your room: {error}</p>
        <button
          className="btn-light"
          onClick={() => { setError(''); saveProfile(authUser.uid, { roomId: null }); setProfile((p) => ({ ...p, roomId: null })) }}
        >
          Join or create another room
        </button>
      </div>
    )
  }

  if (!data) return <Loading text="Opening your room…" />

  const user = data.members.find((m) => m.id === authUser.uid) || { id: authUser.uid, name: me.name }
  const props = { data, update, setPage, user, logout }

  return (
    <div className="min-h-screen max-w-md mx-auto pb-28">
      <Header room={data.room} user={user} />

      <main className="px-4 pt-20 flex flex-col gap-5">
        {error && (
          <p className="bg-error-container text-error text-sm rounded-xl p-3" onClick={() => setError('')}>
            {error} (tap to close)
          </p>
        )}
        {page === 'home' && <Dashboard {...props} />}
        {page === 'expenses' && <Expenses {...props} />}
        {page === 'add' && <AddExpense {...props} />}
        {page === 'jobs' && <Jobs {...props} />}
        {page === 'room' && <Room {...props} />}
      </main>

      <BottomNav page={page} setPage={setPage} />
    </div>
  )
}
