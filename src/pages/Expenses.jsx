import { useState } from 'react'
import { money, monthKey, monthLabel, CATEGORY_ICONS } from '../data'
import SureButton from '../components/SureButton'

export default function Expenses({ data, update, setPage }) {
  const { room, members, expenses } = data
  const cur = room.currency
  const nameOf = (id) => members.find((m) => m.id === id)?.name || 'Removed'

  const [filter, setFilter] = useState('All')
  const chips = ['All', ...data.categories, 'Settlement']

  const shown = expenses
    .filter((e) => filter === 'All' || e.category === filter)
    .sort((a, b) => b.date.localeCompare(a.date))

  // Group by month
  const groups = {}
  shown.forEach((e) => {
    const key = monthKey(e.date)
    groups[key] = groups[key] || []
    groups[key].push(e)
  })

  function remove(id) {
    update('expenses', expenses.filter((e) => e.id !== id))
  }

  return (
    <>
      <h1 className="font-head font-bold text-2xl">Expenses</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {chips.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap ${
              c === filter ? 'bg-primary text-white' : 'bg-surface-container'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="card text-center">
          <span className="icon !text-4xl text-outline">receipt_long</span>
          <p className="text-sm text-on-surface-variant mt-2">No expenses yet.</p>
          <button onClick={() => setPage('add')} className="btn-primary mt-4">Add first expense</button>
        </div>
      )}

      {Object.entries(groups).map(([key, list]) => (
        <div key={key} className="flex flex-col gap-2">
          <div className="flex justify-between px-1 text-xs text-on-surface-variant font-semibold uppercase tracking-wider">
            <span>{monthLabel(key)}</span>
            <span>{money(list.reduce((s, e) => s + e.amount, 0), cur)}</span>
          </div>

          {list.map((e) => (
            <div key={e.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-surface-container text-primary flex items-center justify-center shrink-0">
                <span className="icon icon-fill">
                  {e.category === 'Settlement' ? 'handshake' : CATEGORY_ICONS[e.category] || 'category'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-head font-semibold truncate">{e.title}</p>
                <p className="text-xs text-on-surface-variant truncate">
                  Paid by {nameOf(e.paidBy)} · {e.date}
                </p>
              </div>
              <div className="text-right">
                <p className="font-head font-semibold text-primary">{money(e.amount, cur)}</p>
                {e.originalCurrency && e.originalCurrency !== cur && (
                  <p className="text-xs text-on-surface-variant">
                    {money(e.originalAmount, e.originalCurrency)}
                  </p>
                )}
                <SureButton onConfirm={() => remove(e.id)} className="text-xs text-error">Delete</SureButton>
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Floating add button */}
      <button
        onClick={() => setPage('add')}
        className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-primary text-white shadow-xl flex items-center justify-center"
      >
        <span className="icon !text-3xl">add</span>
      </button>
    </>
  )
}
