import { icons } from './role-paths.js'
import './role-icon.css'

export default function RoleIcon({ role }) {
  const [place, map] = icons[role]
  return <svg className="role-icon" viewBox="0 0 34 34" aria-hidden="true">{map && <path d={map} opacity="0.32"/>}<path d={place}/></svg>
}
