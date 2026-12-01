import { useState } from 'react'
import { CURRENCIES, CATEGORY_ICONS, convert, money, makeId, today, initials } from '../data'

export default function AddExpense({ data, update, setPage }) {
  const { room, members, categories, expenses } = data
  const roomCur = room.currency

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState(roomCur)
  const [category, setCategory] = useState(categories[0] || 'Other')
  const [paidBy, setPaidBy] = useState(members[0]?.id || '')
  const [splitBetween, setSplitBetween] = useState(members.map((m) => m.id))
  const [date, setDate] = useState(today())
  const [error, setError] = useState('')

  // Amount converted to the room currency
  const amountInRoomCur = convert(Number(amount) || 0, currency, roomCur)
  const share = splitBetween.length ? amountInRoomCur / splitBetween.length : 0

  function toggleMember(id) {
    setSplitBetween((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    )
  }

  function save() {
    if (!title.trim() || !amount || splitBetween.length === 0) {
      setError('Please add a title, an amount and at least one person.')
      return
    }
    const expense = {
      id: makeId(),
      title: title.trim(),
      amount: amountInRoomCur,
      originalAmount: Number(amount),
      originalCurrency: currency,
      category,
      paidBy,
      splitBetween,
      date,
    }
    update('expenses', [expense, ...expenses])
    setPage('expenses')
  }

  if (members.length === 0) {
    return (
      <div className="card text-center">
        <p className="text-sm">Add room members first.</p>
        <button onClick={() => setPage('room')} className="btn-primary mt-4">Go to Room</button>
      </div>
    )
  }

  return (
    <>
      <div className="bg-primary text-white rounded-2xl p-5 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <span className="icon">receipt_long</span>
          </div>
          <div>
            <h2 className="font-head font-semibold text-xl">Add Expense</h2>
            <p className="text-xs text-white/80">{room.name} · {members.length} members</p>
          </div>
        </div>
        <span className="bg-primary-container text-on-primary-container text-xs px-3 py-1 rounded-full">
          {roomCur} Base
        </span>
      </div>

      <div className="card flex flex-col gap-5">
        {/* Amount + currency */}
        <div>
          <label className="label">Amount & Currency</label>
          <div className="bg-surface-low rounded-xl p-4">
            <div className="flex items-center gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-white rounded-lg px-2 py-2 font-medium outline-none shadow-sm"
              >
                {Object.keys(CURRENCIES).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-transparent text-right font-head font-bold text-3xl outline-none"
              />
            </div>
            {currency !== roomCur && (
              <p className="text-sm text-primary font-medium mt-3 pt-3 border-t border-surface-high">
                ≈ {money(amountInRoomCur, roomCur)}
              </p>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="label">Expense Title</label>
          <input
            className="input"
            placeholder="e.g. Dinner at Kerala hotel"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Category */}
        <div>
          <label className="label">Category</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium ${
                  c === category ? 'bg-primary text-white' : 'bg-surface-high text-on-surface-variant'
                }`}
              >
                <span className="icon !text-lg">{CATEGORY_ICONS[c] || 'category'}</span>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Paid by */}
        <div>
          <label className="label">Paid By</label>
          <select className="input" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        {/* Split between */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="label !mb-0">Split Between (equal)</label>
            <button
              onClick={() => setSplitBetween(members.map((m) => m.id))}
              className="text-xs text-primary font-medium"
            >
              Select all
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {members.map((m) => {
              const checked = splitBetween.includes(m.id)
              return (
                <label
                  key={m.id}
                  className="flex items-center justify-between bg-surface-low p-3 rounded-xl cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMember(m.id)}
                      className="w-5 h-5 accent-primary"
                    />
                    <div className="w-8 h-8 rounded-full bg-mint text-primary flex items-center justify-center text-xs font-bold">
                      {initials(m.name)}
                    </div>
                    <span className="font-medium">{m.name}</span>
                  </div>
                  <span className="text-xs text-outline">{checked ? money(share, roomCur) : '–'}</span>
                </label>
              )
            })}
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        {error && <p className="text-sm text-error">{error}</p>}
        <div className="flex gap-3">
          <button onClick={() => setPage('expenses')} className="btn-light flex-1">Cancel</button>
          <button onClick={save} className="btn-primary flex-1">Save Expense</button>
        </div>
      </div>
    </>
  )
}
