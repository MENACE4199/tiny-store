import React, { useEffect, useMemo, useState } from 'react'
import Settings from './Settings'
import Composer from './Composer'
import Queue from './Queue'

const TABS = ['Composer', 'Queue', 'Settings']

export default function App() {
  const [active, setActive] = useState(() => localStorage.getItem('tab') || 'Composer')

  useEffect(() => {
    localStorage.setItem('tab', active)
  }, [active])

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-800 sticky top-0 bg-gray-900/70 backdrop-blur z-10">
        <div className="max-w-5xl mx-auto p-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Automation Hub</h1>
          <nav className="flex gap-2">
            {TABS.map(tab => (
              <button key={tab} className={`px-3 py-2 rounded ${active===tab? 'bg-emerald-700' : 'bg-gray-800'}`} onClick={()=>setActive(tab)}>
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4 space-y-4">
        {active === 'Settings' && <Settings />}
        {active === 'Composer' && <Composer />}
        {active === 'Queue' && <Queue />}
      </main>
    </div>
  )
}