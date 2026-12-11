import { Route, Routes } from 'react-router-dom'
import Navbar from './layout/Navbar'
import Chat from './pages/Chat'
import Generate from './pages/Generate'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Upload from './pages/Upload'

function App() {
  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-12 pt-5 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
