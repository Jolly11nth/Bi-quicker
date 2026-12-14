import { useEffect, useState } from 'react'
import { StoreLocationPermission } from './components/LocationPermission'
import { CustomerLocationPermission } from './components/CustomerLocationPermission'
import { RoleSelection } from './pages/RoleSelection'
import { SignIn } from './pages/SignIn'
import { SignUp } from './pages/SignUp'
import { Dashboard } from './pages/Dashboard'
import { AdminChatOverview, OrderCenter } from './pages/OrderCenterV2'
import { roleFromSegment } from './lib/roles'
import { getSession } from './lib/storage'
import type { RoleKey } from './lib/types'

type CommerceMode = 'shop' | 'list' | 'order'
type Route =
  | { type: 'home' }
  | { type: 'signin' | 'signup' | 'dashboard'; role: RoleKey }
  | { type: 'commerce'; role: RoleKey; mode: CommerceMode; orderId?: string }
  | { type: 'admin-chats' }

function parseRoute(): Route {
  const path = window.location.hash.replace(/^#/, '') || '/'
  if (previewMode && path.includes('super-admin')) return { type: 'home' }
  if (path === '/') return { type: 'home' }
  const match = path.match(/^\/(customer|store-admin|rider|super-admin)\/(signin|signup|dashboard|shop|orders|order\/([^/]+))$/)
  if (!match) {
    if (path === '/super-admin/chats') return { type: 'admin-chats' }
    return { type: 'home' }
  }
  const requestedRole = roleFromSegment(match[1])!
  const segment = match[2]
  const role = segment.startsWith('order/') ? (getSession()?.role || requestedRole) : requestedRole
  if (segment === 'shop') return { type: 'commerce', role, mode: 'shop' }
  if (segment === 'orders') return { type: 'commerce', role, mode: 'list' }
  if (segment.startsWith('order/')) return { type: 'commerce', role, mode: 'order', orderId: match[3] }
  return { type: segment as 'signin' | 'signup' | 'dashboard', role }
}

// GitHub Pages is a frontend-only preview; production builds keep the real API.
const previewMode = import.meta.env.BASE_URL !== '/'

export default function App() {
  const [route, setRoute] = useState<Route>(parseRoute())
  useEffect(() => {
    const onHash = () => setRoute(parseRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (route.type === 'home') return <RoleSelection previewMode={previewMode} />
  if (route.type === 'admin-chats') return previewMode ? <RoleSelection previewMode /> : <AdminChatOverview />
  if (route.type === 'commerce') return <><OrderCenter role={route.role} mode={route.mode} orderId={route.orderId} /></>
  if (route.type === 'dashboard') return <><Dashboard role={route.role} />{route.role === 'store' && <StoreLocationPermission />}{route.role === 'customer' && <CustomerLocationPermission />}</>
  if (route.type === 'signup' && route.role !== 'admin') return <SignUp role={route.role as Exclude<RoleKey, 'admin'>} />
  return <SignIn role={route.role} />
}
