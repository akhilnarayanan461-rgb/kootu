import { useState } from 'react'

// A button that asks "Sure?" on the first tap and runs the action on the second tap.
export default function SureButton({ onConfirm, children, className = '' }) {
  const [asking, setAsking] = useState(false)

  function handleClick() {
    if (asking) {
      onConfirm()
      setAsking(false)
    } else {
      setAsking(true)
      setTimeout(() => setAsking(false), 3000) // reset if not tapped again
    }
  }

  return (
    <button onClick={handleClick} className={className}>
      {asking ? 'Sure? Tap again' : children}
    </button>
  )
}
