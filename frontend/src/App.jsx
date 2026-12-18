import { Navigate, Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage.jsx'
import ListenerPage from './pages/ListenerPage.jsx'
import ArtistPage from './pages/ArtistPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/auth/sign-in" replace />} />
      <Route path="/browse" element={<ListenerPage />} />
      <Route path="/artist/workspace" element={<ArtistPage />} />
      <Route path="/auth/sign-in" element={<AuthPage mode="sign-in" />} />
      <Route path="/auth/sign-up" element={<AuthPage mode="sign-up" />} />
      <Route path="*" element={<Navigate to="/auth/sign-in" replace />} />
    </Routes>
  )
}
