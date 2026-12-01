import { useState } from 'react'
import {
  makeId, periodStart, whoseTurn, upcomingTurns, startIndexFor,
  rotationPeople, isDoneNow, niceDate,
} from '../data'
import SureButton from '../components/SureButton'

const ICONS = ['cleaning_services', 'shower', 'kitchen', 'delete', 'cooking', 'local_laundry_service', 'water_drop', 'shopping_cart']
const FREQUENCIES = ['Daily', 'Weekly', 'Monthly']
const PERIOD_WORD = { Daily: 'today', Weekly: 'this week', Monthly: 'this month' }

export default function Jobs({ data, update }) {
  const { members, jobs } = data

  // New job form
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState(ICONS[0])
  const [frequency, setFrequency] = useState('Weekly')
  const [people, setPeople] = useState(members.map((m) => m.id))
  const [first, setFirst] = useState(members[0]?.id || '')
  const [error, setError] = useState('')

  function togglePerson(id) {
    setPeople((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
  }

  function addJob() {
    if (!name.trim()) return setError('Please give the job a name.')
    if (people.length === 0) return setError('Pick at least one person for the rotation.')

    // Keep the room's member order, start the rotation with the chosen person
    const ordered = members.filter((m) => people.includes(m.id)).map((m) => m.id)
    const startIndex = Math.max(0, ordered.indexOf(first))

    const job = {
      id: makeId(),
      name: name.trim(),
      icon,
      frequency,
      people: ordered,
      startDate: periodStart(frequency),
      startIndex,
      doneFor: null,
    }
    update('jobs', [...jobs, job])
    setError('')
    setName('')
    setShowForm(false)
  }

  const changeJob = (id, changes) =>
    update('jobs', jobs.map((j) => (j.id === id ? { ...j, ...changes } : j)))

  // Pick someone else for now – the rotation carries on from them
  function setCurrent(job, personId) {
    changeJob(job.id, { startIndex: startIndexFor(job, members, personId), doneFor: null })
  }

  function toggleDone(job) {
    changeJob(job.id, { doneFor: isDoneNow(job) ? null : periodStart(job.frequency) })
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-head font-bold text-2xl">Room Jobs</h1>
          <p className="text-xs text-on-surface-variant">Turns change automatically every week (Monday)</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary !py-2 flex items-center gap-1 text-sm">
          <span className="icon !text-lg">{showForm ? 'close' : 'add'}</span>
          {showForm ? 'Close' : 'New job'}
        </button>
      </div>

      {/* Add new job form */}
      {showForm && (
        <div className="card flex flex-col gap-4">
          <div>
            <label className="label">Job name</label>
            <input
              className="input"
              placeholder="e.g. Bathroom cleaning"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map((i) => (
                <button
                  key={i}
                  onClick={() => setIcon(i)}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    i === icon ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <span className="icon">{i}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Change person every</label>
            <div className="flex gap-2">
              {FREQUENCIES.map((f) => (
                <button
                  key={f}
                  onClick={() => setFrequency(f)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium ${
                    f === frequency ? 'bg-primary text-white' : 'bg-surface-container'
                  }`}
                >
                  {f === 'Daily' ? 'Day' : f === 'Weekly' ? 'Week' : 'Month'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Who is in the rotation</label>
            <div className="flex flex-wrap gap-2">
              {members.map((m) => {
                const on = people.includes(m.id)
                return (
                  <button
                    key={m.id}
                    onClick={() => togglePerson(m.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium ${
                      on ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {on ? '✓ ' : ''}{m.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="label">Who starts {PERIOD_WORD[frequency]}</label>
            <select className="input" value={first} onChange={(e) => setFirst(e.target.value)}>
              {members.filter((m) => people.includes(m.id)).map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-error">{error}</p>}
          <button onClick={addJob} className="btn-primary">Add Job</button>
        </div>
      )}

      {jobs.length === 0 && !showForm && (
        <div className="card text-center text-sm text-on-surface-variant">
          No jobs yet. Tap <b>New job</b> to add one.
        </div>
      )}

      {/* Job list */}
      {jobs.map((job) => {
        const current = whoseTurn(job, members)
        const done = isDoneNow(job)
        const upcoming = upcomingTurns(job, members, 4).slice(1)

        return (
          <div key={job.id} className="card flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-mint text-primary flex items-center justify-center">
                  <span className="icon icon-fill">{job.icon}</span>
                </div>
                <div>
                  <p className="font-head font-semibold">{job.name}</p>
                  <p className="text-xs text-on-surface-variant">
                    Rotates {job.frequency.toLowerCase()} · {rotationPeople(job, members).length} people
                  </p>
                </div>
              </div>
              <SureButton onConfirm={() => update('jobs', jobs.filter((j) => j.id !== job.id))} className="text-xs text-error font-medium">
                Delete
              </SureButton>
            </div>

            {/* This period */}
            <div className={`rounded-xl p-3 flex items-center justify-between gap-2 ${done ? 'bg-mint/40' : 'bg-surface-low'}`}>
              <div>
                <p className="text-xs text-on-surface-variant">Turn {PERIOD_WORD[job.frequency]}</p>
                {current ? (
                  <select
                    value={current.id}
                    onChange={(e) => setCurrent(job, e.target.value)}
                    className="bg-transparent font-head font-semibold text-lg outline-none"
                  >
                    {rotationPeople(job, members).map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-error">Nobody in this rotation</p>
                )}
              </div>
              <button
                onClick={() => toggleDone(job)}
                className={`rounded-xl py-2 px-3 text-sm font-medium flex items-center gap-1 ${
                  done ? 'bg-white text-primary' : 'bg-primary text-white'
                }`}
              >
                <span className="icon !text-lg icon-fill">{done ? 'check_circle' : 'radio_button_unchecked'}</span>
                {done ? 'Done' : 'Mark done'}
              </button>
            </div>

            {/* Next turns */}
            {upcoming.length > 0 && (
              <div className="flex flex-col gap-1">
                <p className="text-xs text-on-surface-variant">Coming up</p>
                {upcoming.map((t) => (
                  <div key={t.start} className="flex justify-between text-sm">
                    <span>{t.person.name}</span>
                    <span className="text-on-surface-variant">from {niceDate(t.start)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}
