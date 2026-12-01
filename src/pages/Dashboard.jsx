import { useState } from 'react'
import {
  money, monthKey, monthLabel, today, makeId,
  paidByMember, balances, settlements, CATEGORY_ICONS, whoseTurn, isDoneNow,
} from '../data'

export default function Dashboard({ data, update, setPage, user }) {
  const { room, members, expenses, jobs } = data
  const cur = room.currency
  const nameOf = (id) => members.find((m) => m.id === id)?.name || 'Removed'

  // ----- Month picker -----
  const months = [...new Set([monthKey(today()), ...expenses.map((e) => monthKey(e.date))])]
    .sort()
    .reverse()
  const [month, setMonth] = useState(months[0])

  // Real expenses of the chosen month (settlements are not spending)
  const monthExpenses = expenses.filter(
    (e) => monthKey(e.date) === month && e.category !== 'Settlement'
  )
  const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0)

  // ----- Who paid how much this month -----
  const paid = paidByMember(monthExpenses, members)
  const maxPaid = Math.max(...Object.values(paid), 1)

  // ----- Spending by category this month -----
  const byCategory = {}
  monthExpenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount
  })

  // ----- Who owes whom (all time) -----
  const toSettle = settlements(balances(expenses, members))

  function settle(s) {
    const payment = {
      id: makeId(),
      title: `${nameOf(s.from)} paid ${nameOf(s.to)}`,
      amount: s.amount,
      category: 'Settlement',
      paidBy: s.from,
      splitBetween: [s.to],
      date: today(),
    }
    update('expenses', [payment, ...expenses])
  }

  return (
    <>
      <div>
        <h1 className="font-head font-bold text-2xl">Hi, {user.name} 👋</h1>
        <p className="text-sm text-on-surface-variant">Here's your room for {monthLabel(month)}</p>
      </div>

      {/* New room: remind the admin to share the code */}
      {members.length === 1 && (
        <div className="bg-mint/40 rounded-2xl p-4 flex items-center gap-3">
          <span className="icon icon-fill text-primary">group_add</span>
          <p className="text-sm">
            Share room code <b className="font-mono tracking-widest text-primary">{room.code}</b> with your
            roommates so they can join.
          </p>
        </div>
      )}

      {/* Month chips */}
      <div className="flex gap-2 overflow-x-auto">
        {months.map((m) => (
          <button
            key={m}
            onClick={() => setMonth(m)}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap ${
              m === month ? 'bg-primary text-white' : 'bg-surface-container'
            }`}
          >
            {monthLabel(m)}
          </button>
        ))}
      </div>

      {/* Total card */}
      <div className="bg-primary text-white rounded-2xl p-5 shadow-md">
        <p className="text-xs uppercase tracking-wider text-on-primary-container">Total spent this month</p>
        <h2 className="font-head font-bold text-3xl mt-1">{money(total, cur)}</h2>
        <p className="text-sm text-white/70 mt-1">
          {monthExpenses.length} expenses · {members.length} members
        </p>
      </div>

      {/* Who paid this month */}
      <div className="card flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h3 className="font-head font-semibold text-lg">Who paid this month</h3>
          <span className="icon text-on-surface-variant">insights</span>
        </div>
        {members.map((m) => (
          <div key={m.id} className="flex items-center gap-3">
            <span className="w-16 text-sm font-medium truncate">{m.name}</span>
            <div className="flex-1 h-3 bg-surface-container rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${(paid[m.id] / maxPaid) * 100}%` }}
              />
            </div>
            <span className="w-24 text-right text-xs text-on-surface-variant">{money(paid[m.id], cur)}</span>
          </div>
        ))}

        {/* Category breakdown */}
        {Object.keys(byCategory).length > 0 && (
          <>
            <p className="text-xs text-on-surface-variant pt-2">By category</p>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(byCategory).map(([cat, amount]) => (
                <div key={cat} className="bg-surface-low rounded-xl p-2.5">
                  <div className="flex items-center gap-1 text-secondary">
                    <span className="icon !text-base">{CATEGORY_ICONS[cat] || 'category'}</span>
                    <span className="text-xs font-medium text-on-surface truncate">{cat}</span>
                  </div>
                  <p className="font-head font-semibold text-sm mt-1">{money(amount, cur)}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Jobs this week */}
      <div className="bg-gradient-to-br from-primary-container to-primary text-white rounded-2xl p-5 shadow-md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs bg-white/10 px-2.5 py-1 rounded-full text-on-primary-container flex items-center gap-1">
            <span className="icon !text-sm icon-fill">cleaning_services</span> Room jobs
          </span>
          <button onClick={() => setPage('jobs')} className="text-xs underline">See all</button>
        </div>
        {jobs.length === 0 && <p className="text-sm text-white/80">No jobs yet.</p>}
        {jobs.slice(0, 3).map((j) => (
          <p key={j.id} className="text-sm py-1">
            {isDoneNow(j) ? '✅ ' : ''}<b>{j.name}</b> → {whoseTurn(j, members)?.name || 'Nobody'}
          </p>
        ))}
      </div>

      {/* Who owes whom */}
      <div className="card flex flex-col gap-3">
        <h3 className="font-head font-semibold text-lg">Who owes whom</h3>
        {toSettle.length === 0 && (
          <p className="text-sm text-on-surface-variant">Everyone is settled up 🎉</p>
        )}
        {toSettle.map((s, i) => (
          <div key={i} className="bg-surface-low rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium">
                {nameOf(s.from)} → {nameOf(s.to)}
              </p>
              <p className="text-sm text-error font-medium">{money(s.amount, cur)}</p>
            </div>
            <button onClick={() => settle(s)} className="btn-primary !py-2 text-sm">
              Mark paid
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
