import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import RequireAuth from './components/routing/RequireAuth'
import PageMessage from './components/ui/PageMessage'
import AuthPage from './pages/AuthPage'
import EventPage from './pages/EventPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import OrganizationsPage from './pages/OrganizationsPage'
import OrganizationPage from './pages/OrganizationPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import EventAttendeesPage from './pages/dashboard/EventAttendeesPage'
import OrganizerOrganizationsPage from './pages/dashboard/OrganizationsPage'
import { useAuth } from './useAuth'
import './App.css'

export default function App() {
  const { loading } = useAuth()

  return (
    <AppLayout>
      {loading ? (
        <div className="page-loading">
          <PageMessage>Loading Eventful…</PageMessage>
        </div>
      ) : (
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/events/:eventId" element={<EventPage />} />
          <Route path="/organizations" element={<OrganizationsPage />} />
          <Route path="/organizations/:organizationId" element={<OrganizationPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route
            path="/dashboard"
            element={<RequireAuth><DashboardPage /></RequireAuth>}
          />
          <Route
            path="/events/:eventId/attendees"
            element={
              <RequireAuth roles={['organizer', 'admin']}>
                <EventAttendeesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/organizations"
            element={
              <RequireAuth roles={['organizer']}>
                <OrganizerOrganizationsPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      )}
    </AppLayout>
  )
}
