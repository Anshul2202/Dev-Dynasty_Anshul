import { Route, Routes } from 'react-router-dom'
import AppShell from './layout/AppShell'
import Chat from './pages/Chat'
import Generate from './pages/Generate'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Upload from './pages/Upload'

function App() {
  return (
    <AppShell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
    </AppShell>
  )
}

export default App
