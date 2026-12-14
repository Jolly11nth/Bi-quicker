import { useState } from 'react'
import { Logo } from '../components/Logo'
import { RoleIcon } from '../components/RoleIcon'
import { roles, signInPath, segmentFromRole } from '../lib/roles'
import { saveSession } from '../lib/storage'
import type { RoleKey } from '../lib/types'
import { LegalDialog } from '../components/LegalDialog'

export function RoleSelection({ previewMode = false }: { previewMode?: boolean }) {
  const [legal, setLegal] = useState<'Terms of Service' | 'Privacy Policy' | null>(null)
  const roleList: RoleKey[] = previewMode ? ['customer', 'store', 'rider'] : ['customer', 'store', 'rider', 'admin']
  const go = (role: RoleKey) => {
    if (previewMode) {
      const demos = {
        customer: { email: 'customer@example.com', name: 'Alex Customer' },
        store: { email: 'store@example.com', name: 'Fresh Basket Owner' },
        rider: { email: 'rider@example.com', name: 'Sam Rider' },
      }
      if (role === 'admin') return
      localStorage.removeItem('bi-quicker:token')
      saveSession({ role, ...demos[role] })
      window.location.hash = `/${segmentFromRole(role)}/dashboard`
      return
    }
    window.location.hash = signInPath(role)
  }
  return <section className="page role-page"><div className="role-shell">
    <header className="role-header"><Logo /><h1 className="role-title">Welcome to <span>Bi-quicker</span></h1>
      <p className="role-subtitle">{previewMode ? 'Explore the interactive frontend demo' : 'Choose your role to get started'}</p>
      {previewMode && <p className="role-subtitle">Preview mode · Sample data only · No real accounts or payments</p>}
    </header>
    <div className="roles">{roleList.map((role) => { const config = roles[role]; return <article className="role-card" key={role} tabIndex={0}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(role) } }}>
      <RoleIcon role={role} /><h2>{config.short}</h2><p>{config.description}</p>
      <button className="primary" onClick={() => go(role)}>{previewMode ? `Explore as ${config.short}` : `Continue as ${config.short}`}</button>
    </article> })}</div>
    <footer className="role-footer">{previewMode ? 'Frontend preview only. Super Admin screens are excluded.' : <>By continuing, you agree to our <button onClick={() => setLegal('Terms of Service')}>Terms of Service</button> and <button onClick={() => setLegal('Privacy Policy')}>Privacy Policy</button></>}</footer>
  </div>{legal && <LegalDialog title={legal} onClose={() => setLegal(null)} />}</section>
}
