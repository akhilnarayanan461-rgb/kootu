const TABS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'expenses', label: 'Expenses', icon: 'receipt_long' },
  { id: 'add', label: 'Add', icon: 'add_circle' },
  { id: 'jobs', label: 'Jobs', icon: 'cleaning_services' },
  { id: 'room', label: 'Room', icon: 'groups' },
]

export default function BottomNav({ page, setPage }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-surface/90 backdrop-blur-xl" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="max-w-md mx-auto flex justify-around items-center h-20 px-2">
        {TABS.map((tab) => {
          const active = page === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setPage(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 w-16 h-16 rounded-xl transition ${
                active ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant'
              }`}
            >
              <span className={`icon ${active ? 'icon-fill' : ''}`}>{tab.icon}</span>
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
