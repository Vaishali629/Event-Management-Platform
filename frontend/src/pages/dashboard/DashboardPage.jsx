import { useAuth } from '../../useAuth'
import AdminDashboard from './AdminDashboard'
import AttendeeDashboard from './AttendeeDashboard'
import OrganizerDashboard from './OrganizerDashboard'

export default function DashboardPage() {
  const { user } = useAuth()
  if (user.role === 'admin') return <AdminDashboard />
  if (user.role === 'organizer') return <OrganizerDashboard />
  return <AttendeeDashboard />
}
