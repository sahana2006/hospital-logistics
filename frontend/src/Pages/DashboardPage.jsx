import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/layout/DashboardLayout'
import RequireAuth from '../components/RequireAuth'
import RequireRole from '../components/RequireRole'
import NurseSidebar from '../components/sidebars/NurseSidebar'
import PorterSidebar from '../components/sidebars/PorterSidebar'
import NurseOverview from './nurse/NurseOverview'
import NurseCreateRequest from './nurse/NurseCreateRequest'
import NurseActiveRequests from './nurse/NurseActiveRequests'
import NurseRequestHistory from './nurse/NurseRequestHistory'
import NurseNotifications from './nurse/NurseNotifications'
import NurseProfile from './nurse/NurseProfile'
import PorterOverview from './porter/PorterOverview'
import PorterAssignedTasks from './porter/PorterAssignedTasks'
import PorterActiveTask from './porter/PorterActiveTask'
import PorterTaskHistory from './porter/PorterTaskHistory'
import PorterNotifications from './porter/PorterNotifications'
import PorterProfile from './porter/PorterProfile'

function DashboardRedirect() {
  const { user } = useAuth()

  if (user?.role === 'PORTER') {
    return <Navigate to="/dashboard/porter/overview" replace />
  }

  return <Navigate to="/dashboard/nurse/overview" replace />
}

function DashboardPage() {
  return (
    <RequireAuth>
      <Routes>
        <Route index element={<DashboardRedirect />} />

        <Route
          path="nurse"
          element={
            <RequireRole role="NURSE">
              <DashboardLayout Sidebar={NurseSidebar} portalLabel="Nurse Portal" />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<NurseOverview />} />
          <Route path="create-request" element={<NurseCreateRequest />} />
          <Route path="active-requests" element={<NurseActiveRequests />} />
          <Route path="request-history" element={<NurseRequestHistory />} />
          <Route path="notifications" element={<NurseNotifications />} />
          <Route path="profile" element={<NurseProfile />} />
        </Route>

        <Route
          path="porter"
          element={
            <RequireRole role="PORTER">
              <DashboardLayout Sidebar={PorterSidebar} portalLabel="Porter Portal" />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<PorterOverview />} />
          <Route path="assigned-tasks" element={<PorterAssignedTasks />} />
          <Route path="active-task" element={<PorterActiveTask />} />
          <Route path="task-history" element={<PorterTaskHistory />} />
          <Route path="notifications" element={<PorterNotifications />} />
          <Route path="profile" element={<PorterProfile />} />
        </Route>

        <Route path="*" element={<DashboardRedirect />} />
      </Routes>
    </RequireAuth>
  )
}

export default DashboardPage
