// ---------- Currencies ----------
// rate = how many AED one unit is worth (sample values, update later with a live API)
export const CURRENCIES = {
  AED: { symbol: 'AED', name: 'UAE Dirham', flag: '🇦🇪', rate: 1 },
  INR: { symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳', rate: 0.044 },
  SAR: { symbol: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦', rate: 0.98 },
  QAR: { symbol: 'QAR', name: 'Qatari Riyal', flag: '🇶🇦', rate: 1.01 },
  OMR: { symbol: 'OMR', name: 'Omani Rial', flag: '🇴🇲', rate: 9.54 },
  KWD: { symbol: 'KWD', name: 'Kuwaiti Dinar', flag: '🇰🇼', rate: 11.95 },
  BHD: { symbol: 'BHD', name: 'Bahraini Dinar', flag: '🇧🇭', rate: 9.74 },
  USD: { symbol: '$', name: 'US Dollar', flag: '🇺🇸', rate: 3.67 },
}

// Convert an amount from one currency to another
export function convert(amount, from, to) {
  const inAED = amount * CURRENCIES[from].rate
  return inAED / CURRENCIES[to].rate
}

// Format money: money(120.5, 'AED') -> "AED 120.50"
export function money(amount, currency) {
  const value = Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${CURRENCIES[currency].symbol} ${value}`
}

// ---------- Simple helpers ----------
export const makeId = () => Math.random().toString(36).slice(2, 9)

export const makeRoomCode = () =>
  Math.random().toString(36).slice(2, 8).toUpperCase()

// "2026-12" style key for a date string
export const monthKey = (date) => date.slice(0, 7)

export function monthLabel(key) {
  const [y, m] = key.split('-')
  return new Date(y, m - 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })
}

// Dates are stored as "YYYY-MM-DD" in the phone's own time zone
const pad = (n) => String(n).padStart(2, '0')
export const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromDateStr = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const today = () => toDateStr(new Date())

export function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toDateStr(d)
}

export function addDays(dateStr, n) {
  const d = fromDateStr(dateStr)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

export function niceDate(dateStr) {
  return fromDateStr(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

// ---------- Job rotation ----------
// Each job remembers the day its rotation started, who was first, and who is in the rotation.
// Whose turn it is today is calculated from the date, so it changes automatically.

// First day of the period that a date falls in (week starts on Monday)
export function periodStart(frequency, dateStr = today()) {
  const d = fromDateStr(dateStr)
  if (frequency === 'Weekly') {
    const day = (d.getDay() + 6) % 7 // Monday = 0
    d.setDate(d.getDate() - day)
  }
  if (frequency === 'Monthly') d.setDate(1)
  return toDateStr(d)
}

// How many days / weeks / months have passed between two period starts
function periodsBetween(frequency, fromStr, toStr) {
  const a = fromDateStr(fromStr)
  const b = fromDateStr(toStr)
  if (frequency === 'Monthly') {
    return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth())
  }
  const days = Math.round((b - a) / 86400000)
  return frequency === 'Weekly' ? Math.floor(days / 7) : days
}

// Move a period start forward by n periods
function shiftPeriod(frequency, startStr, n) {
  if (frequency === 'Monthly') {
    const d = fromDateStr(startStr)
    d.setMonth(d.getMonth() + n)
    return toDateStr(d)
  }
  return addDays(startStr, frequency === 'Weekly' ? n * 7 : n)
}

// People in this job's rotation who are still in the room
export function rotationPeople(job, members) {
  const ids = job.people?.length ? job.people : members.map((m) => m.id)
  return members.filter((m) => ids.includes(m.id))
}

// Whose turn it is. offset 0 = this period, 1 = next period, etc.
export function whoseTurn(job, members, offset = 0) {
  const people = rotationPeople(job, members)
  if (people.length === 0) return null
  const passed = periodsBetween(job.frequency, job.startDate, periodStart(job.frequency))
  const index = (((job.startIndex + passed + offset) % people.length) + people.length) % people.length
  return people[index]
}

// The next few turns, with the date each one starts
export function upcomingTurns(job, members, count = 4) {
  const now = periodStart(job.frequency)
  const list = []
  for (let i = 0; i < count; i++) {
    const person = whoseTurn(job, members, i)
    if (person) list.push({ person, start: shiftPeriod(job.frequency, now, i) })
  }
  return list
}

// Make the chosen person's turn the current one (rotation continues from them)
export function startIndexFor(job, members, personId) {
  const people = rotationPeople(job, members)
  const chosen = people.findIndex((m) => m.id === personId)
  const passed = periodsBetween(job.frequency, job.startDate, periodStart(job.frequency))
  return (((chosen - passed) % people.length) + people.length) % people.length
}

export const isDoneNow = (job) => job.doneFor === periodStart(job.frequency)

// Upgrade jobs saved by the older version of the app
export function normalizeJob(job, members) {
  if (job.startDate) return job
  const startIndex = Math.max(0, members.findIndex((m) => m.id === job.assignedTo))
  return {
    id: job.id,
    name: job.name,
    icon: job.icon,
    frequency: job.frequency,
    people: members.map((m) => m.id),
    startDate: periodStart(job.frequency),
    startIndex,
    doneFor: null,
  }
}

export const initials = (name) =>
  name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

// ---------- Starting data (used the first time the app opens) ----------
export const CATEGORY_ICONS = {
  Food: 'restaurant',
  Groceries: 'shopping_cart',
  'Water can': 'water_drop',
  Gas: 'local_fire_department',
  Internet: 'wifi',
  Other: 'category',
}

export const defaultData = {
  room: {
    name: 'Discovery Gardens 410',
    place: 'Discovery Gardens',
    roomNo: '410',
    code: 'DG410',
    currency: 'AED',
  },
  members: [
    { id: 'm1', name: 'Akhil' },
    { id: 'm2', name: 'Rashid' },
    { id: 'm3', name: 'Jithin' },
  ],
  categories: ['Food', 'Groceries', 'Water can', 'Gas', 'Other'],
  // Sample expenses so you can see how it works – delete them any time
  expenses: [
    { id: 's1', title: 'Dinner at Kerala hotel (sample)', amount: 120, category: 'Food', paidBy: 'm1', splitBetween: ['m1', 'm2', 'm3'], date: daysAgo(1) },
    { id: 's2', title: 'Lulu groceries (sample)', amount: 85.5, category: 'Groceries', paidBy: 'm2', splitBetween: ['m1', 'm2', 'm3'], date: daysAgo(3) },
    { id: 's3', title: 'Water cans (sample)', amount: 30, category: 'Water can', paidBy: 'm3', splitBetween: ['m1', 'm2', 'm3'], date: daysAgo(5) },
    { id: 's4', title: 'Biryani night (sample)', amount: 1000, originalAmount: 1000, originalCurrency: 'INR', category: 'Food', paidBy: 'm1', splitBetween: ['m1', 'm2'], date: daysAgo(35) },
  ].map((e) => (e.originalCurrency ? { ...e, amount: e.amount * 0.044 } : e)),
  jobs: [
    { id: 'j1', name: 'Bathroom cleaning', icon: 'shower', frequency: 'Weekly', people: ['m1', 'm2', 'm3'], startDate: periodStart('Weekly'), startIndex: 0, doneFor: null },
    { id: 'j2', name: 'Kitchen cleaning', icon: 'kitchen', frequency: 'Weekly', people: ['m1', 'm2', 'm3'], startDate: periodStart('Weekly'), startIndex: 1, doneFor: null },
    { id: 'j3', name: 'Garbage', icon: 'delete', frequency: 'Weekly', people: ['m1', 'm2', 'm3'], startDate: periodStart('Weekly'), startIndex: 2, doneFor: null },
  ],
}

// ---------- Money calculations ----------

// How much each member paid (in room currency) for a list of expenses
export function paidByMember(expenses, members) {
  const totals = {}
  members.forEach((m) => (totals[m.id] = 0))
  expenses.forEach((e) => {
    if (totals[e.paidBy] !== undefined) totals[e.paidBy] += e.amount
  })
  return totals
}

// Net balance: positive = gets money back, negative = owes money
export function balances(expenses, members) {
  const bal = {}
  members.forEach((m) => (bal[m.id] = 0))

  expenses.forEach((e) => {
    const share = e.amount / e.splitBetween.length
    if (bal[e.paidBy] !== undefined) bal[e.paidBy] += e.amount
    e.splitBetween.forEach((id) => {
      if (bal[id] !== undefined) bal[id] -= share
    })
  })
  return bal
}

// Turn balances into a short "who pays whom" list
export function settlements(bal) {
  const owe = []
  const get = []
  Object.entries(bal).forEach(([id, amount]) => {
    if (amount < -0.01) owe.push({ id, amount: -amount })
    if (amount > 0.01) get.push({ id, amount })
  })

  const list = []
  let i = 0
  let j = 0
  while (i < owe.length && j < get.length) {
    const pay = Math.min(owe[i].amount, get[j].amount)
    list.push({ from: owe[i].id, to: get[j].id, amount: pay })
    owe[i].amount -= pay
    get[j].amount -= pay
    if (owe[i].amount < 0.01) i++
    if (get[j].amount < 0.01) j++
  }
  return list
}
