import { useState } from 'react'
import AuthModal from './components/AuthModal'
import MainStage from './components/MainStage'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { findAlgorithmById } from './data/algorithms'
import { useProgress } from './hooks/useProgress'
import { useTheme } from './hooks/useTheme'

function App() {
  const { theme, toggleTheme } = useTheme()
  const progress = useProgress()
  const [selectedId, setSelectedId] = useState('bubble-sort')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [authModalMode, setAuthModalMode] = useState(null)

  const selectedAlgorithm = findAlgorithmById(selectedId)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <Sidebar
          selectedId={selectedId}
          onSelect={setSelectedId}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          completedIds={progress.completedIds}
          completedCount={progress.completedCount}
        />
        <MainStage
          algorithm={selectedAlgorithm}
          onSelectAlgorithm={setSelectedId}
          onOpenAuth={(mode) => setAuthModalMode(mode)}
          isLearned={progress.isCompleted(selectedId)}
          isSavingProgress={progress.savingId === selectedId}
          progressError={progress.error}
          onToggleLearned={() => progress.toggleProgress(selectedId)}
        />
      </div>

      {authModalMode && (
        <AuthModal
          key={authModalMode}
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
        />
      )}
    </div>
  )
}

export default App
