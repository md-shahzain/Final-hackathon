import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppProvider'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Explore from './pages/Explore'
import Create from './pages/Create'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import Messages from './pages/Messages'
import Onboarding from './pages/Onboarding'
import RequestDetail from './pages/RequestDetail'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />

            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/requests/:requestId" element={<RequestDetail />} />
              <Route path="/create" element={<Create />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
