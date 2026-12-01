import { useState } from 'react'
import { CURRENCIES, makeId, makeRoomCode, initials, whoseTurn, startIndexFor } from '../data'
import SureButton from '../components/SureButton'

export default function Room({ data, update, user, logout }) {
  const { room, members, categories, expenses } = data

  const [newMember, setNewMember] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [copied, setCopied] = useState(false)

  const changeRoom = (changes) => update('room', { ...room, ...changes })

  // Room name = place + room number (older rooms only have a name)
  const place = room.place ?? room.name
  const roomNo = room.roomNo ?? ''
  const changePlace = (p, n) =>
    changeRoom({ place: p, roomNo: n, name: [p.trim(), n.trim()].filter(Boolean).join(' ') || 'My Room' })

  function addMember() {
    if (!newMember.trim()) return
    const person = { id: makeId(), name: newMember.trim() }
    const newMembers = [...members, person]
    update('members', newMembers)

    // Add the new person to every job rotation, keeping whoever's turn it is now
    update('jobs', data.jobs.map((job) => {
      const current = whoseTurn(job, members)
      const updated = { ...job, people: [...(job.people || members.map((m) => m.id)), person.id] }
      return current ? { ...updated, startIndex: startIndexFor(updated, newMembers, current.id) } : updated
    }))
    setNewMember('')
  }

  function removeMember(id) {
    update('members', members.filter((m) => m.id !== id))
  }

  function addCategory() {
    const name = newCategory.trim()
    if (!name || categories.includes(name)) return
    update('categories', [...categories, name])
    setNewCategory('')
  }

  function changeCurrency(code) {
    if (code === room.currency) return
    changeRoom({ currency: code })
  }

  function copyCode() {
    navigator.clipboard?.writeText(room.code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }


  return (
    <>
      <h1 className="font-head font-bold text-2xl">Room Settings</h1>

      {/* Room name + code */}
      <div className="card flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-outline font-semibold">Room Admin</span>
          <span className="bg-primary-container text-on-primary-container text-xs px-3 py-1 rounded-full">
            {members.length} Members
          </span>
        </div>
        <div>
          <label className="label">Place / building name</label>
          <input
            className="input"
            placeholder="e.g. Discovery Gardens"
            value={place}
            onChange={(e) => changePlace(e.target.value, roomNo)}
          />
        </div>
        <div>
          <label className="label">Room / flat number</label>
          <input
            className="input"
            placeholder="e.g. 410"
            value={roomNo}
            onChange={(e) => changePlace(place, e.target.value)}
          />
        </div>
        <div>
          <label className="label">Room Code</label>
          <div className="flex items-center justify-between bg-surface-low px-4 py-3 rounded-xl">
            <span className="font-mono font-semibold tracking-widest">{room.code}</span>
            <div className="flex gap-3">
              <button onClick={copyCode} className="text-primary text-sm font-medium">{copied ? 'Copied!' : 'Copy'}</button>
              <button onClick={() => changeRoom({ code: makeRoomCode() })} className="text-outline text-sm">New</button>
            </div>
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="card flex flex-col gap-3">
        <h3 className="font-head font-semibold text-lg">Members</h3>
        {members.map((m) => (
          <div key={m.id} className="flex items-center justify-between bg-surface-low p-3 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-mint text-primary flex items-center justify-center text-xs font-bold">
                {initials(m.name)}
              </div>
              <span className="font-medium">{m.name}</span>
            </div>
            {m.id === user.id ? (
              <span className="text-xs text-outline">You</span>
            ) : (
              <SureButton onConfirm={() => removeMember(m.id)} className="text-error text-sm">Remove</SureButton>
            )}
          </div>
        ))}
        <div className="flex gap-2">
          <input
            className="input"
            placeholder="New member name"
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMember()}
          />
          <button onClick={addMember} className="btn-primary">Add</button>
        </div>
      </div>

      {/* Categories */}
      <div className="card flex flex-col gap-3">
        <h3 className="font-head font-semibold text-lg">Expense Categories</h3>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c} className="bg-mint/50 text-primary px-3 py-1.5 rounded-full text-sm flex items-center gap-1">
              {c}
              <button onClick={() => update('categories', categories.filter((x) => x !== c))}>
                <span className="icon !text-base">close</span>
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className="input"
            placeholder="e.g. Rent, DEWA"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCategory()}
          />
          <button onClick={addCategory} className="btn-primary">Add</button>
        </div>
      </div>

      {/* Currency */}
      <div className="card flex flex-col gap-3">
        <div>
          <h3 className="font-head font-semibold text-lg">Base Currency</h3>
          <p className="text-xs text-on-surface-variant">Used for all totals and splits</p>
        </div>
        {Object.entries(CURRENCIES).map(([code, c]) => {
          const active = code === room.currency
          return (
            <button
              key={code}
              onClick={() => changeCurrency(code)}
              className={`flex items-center justify-between p-3 rounded-xl text-left ${
                active ? 'bg-primary-container text-on-primary-container' : 'bg-surface-low'
              }`}
            >
              <span className="flex items-center gap-3">
                <span className="text-2xl">{c.flag}</span>
                <span>
                  <b className={active ? 'text-white' : ''}>{code}</b>
                  <span className="block text-xs opacity-80">{c.name}</span>
                </span>
              </span>
              {active && <span className="icon">check_circle</span>}
            </button>
          )
        })}
        <p className="text-xs text-outline">Exchange rates are sample values for now.</p>
      </div>

      {expenses.length > 0 && (
        <p className="text-xs text-outline -mt-3">Changing currency does not convert old expenses.</p>
      )}

      <button onClick={logout} className="btn-light flex items-center justify-center gap-2">
        <span className="icon">logout</span> Log out ({user.name})
      </button>


    </>
  )
}
