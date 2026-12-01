export default function Header({ room, user }) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-surface/80 backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="max-w-md mx-auto h-16 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center font-head font-bold">
            K
          </div>
          <div className="leading-tight">
            <p className="font-head font-bold text-primary">Kootu</p>
            <p className="text-xs text-on-surface-variant">{room.name}</p>
          </div>
        </div>
        <div className="w-9 h-9 rounded-full bg-mint text-primary flex items-center justify-center text-xs font-bold">
          {user.name.slice(0, 2).toUpperCase()}
        </div>
      </div>
    </header>
  )
}
