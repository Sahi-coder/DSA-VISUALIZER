import { useState } from 'react'
import AuthModal from './components/AuthModal'
import LandingPage from './components/LandingPage'
import MainStage from './components/MainStage'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { findAlgorithmById } from './data/algorithms'
import { ROUTES, useAppRoute } from './hooks/useAppRoute'
import { useProgress } from './hooks/useProgress'
import { useTheme } from './hooks/useTheme'

function App() {
  const { theme, toggleTheme } = useTheme()
  const { isHome, isVisualizer, navigate } = useAppRoute()
  const progress = useProgress()
  const [selectedId, setSelectedId] = useState('bubble-sort')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [authModalMode, setAuthModalMode] = useState(null)

  const selectedAlgorithm = findAlgorithmById(selectedId)

  function handleNavigateHome() {
    setIsSidebarOpen(false)
    navigate(ROUTES.home)
  }

  function handleStartVisualizing() {
    setIsSidebarOpen(false)
    navigate(ROUTES.visualizer)
  }

  return (
    <div
      className={`flex min-h-screen flex-col text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${
        isHome ? 'bg-white' : 'bg-slate-50'
      } ${isVisualizer ? 'lg:h-dvh lg:overflow-hidden' : ''}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        {isHome ? 'Skip to content' : 'Skip to visualizer'}
      </a>
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
        showSidebarToggle={isVisualizer}
        onNavigateHome={handleNavigateHome}
      />

      {isHome ? (
        <LandingPage
          onStartVisualizing={handleStartVisualizing}
          onSignUpFree={() => setAuthModalMode('register')}
        />
      ) : (
        <div className="mx-auto flex w-full max-w-[1600px] flex-1 lg:min-h-0">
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
      )}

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
