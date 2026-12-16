import { useEffect, useId, useRef, useState } from 'react'
import { CODE_TOKEN_CLASSES, tokenizeCodeLine } from '../utils/codeHighlight'

const LANGUAGES = [
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'python', label: 'Python' },
]

function resolveActiveLines(activeCodeLine, language) {
  if (activeCodeLine === null || activeCodeLine === undefined) {
    return new Set()
  }

  let value = activeCodeLine
  if (typeof value === 'object' && !Array.isArray(value)) {
    value = value[language] ?? null
  }

  if (value === null || value === undefined) {
    return new Set()
  }

  const list = Array.isArray(value) ? value : [value]
  return new Set(list.filter((lineNum) => Number.isInteger(lineNum) && lineNum > 0))
}

function CodeTabs({
  snippets,
  activeCodeLine = null,
  title = 'Code Reference (C++ / Java / Python)',
  fillHeight = false,
}) {
  const [activeLang, setActiveLang] = useState('cpp')
  const [copied, setCopied] = useState(false)
  const panelRef = useRef(null)
  const baseId = useId()

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])

  const availableLanguages = snippets
    ? LANGUAGES.filter(
        (lang) => typeof snippets[lang.id] === 'string' && snippets[lang.id].trim().length > 0
      )
    : []

  const currentLang =
    availableLanguages.length > 0
      ? availableLanguages.some((l) => l.id === activeLang)
        ? activeLang
        : availableLanguages[0].id
      : null

  const activeLineSet = currentLang ? resolveActiveLines(activeCodeLine, currentLang) : new Set()
  const activeLineLabel =
    activeLineSet.size > 0
      ? `Active line: ${Array.from(activeLineSet).sort((a, b) => a - b).join(', ')}`
      : null

  useEffect(() => {
    const panel = panelRef.current
    if (!panel || !activeLineLabel) return
    const activeEl = panel.querySelector('[data-active-line="true"]')
    if (!activeEl) return

    const elTop = activeEl.offsetTop
    const elBottom = elTop + activeEl.offsetHeight
    const viewTop = panel.scrollTop
    const viewBottom = viewTop + panel.clientHeight

    if (elTop < viewTop + 24 || elBottom > viewBottom - 24) {
      const targetTop = Math.max(0, elTop - panel.clientHeight / 2 + activeEl.offsetHeight / 2)
      if (typeof panel.scrollTo === 'function') {
        panel.scrollTo({ top: targetTop, behavior: 'smooth' })
      } else {
        panel.scrollTop = targetTop
      }
    }
  }, [activeLineLabel, currentLang])

  if (!snippets || availableLanguages.length === 0 || !currentLang) {
    return null
  }

  const code = snippets[currentLang].trimEnd()
  const lines = code.split('\n')

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code)
      }
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  function handleTabKeyDown(event, index) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    const delta = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (index + delta + availableLanguages.length) % availableLanguages.length
    setActiveLang(availableLanguages[nextIndex].id)
    setCopied(false)
  }

  return (
    <section
      aria-label="Implementation code viewer"
      className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
        fillHeight ? 'flex h-full min-h-0 flex-col p-3' : 'p-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {title}
          </h2>
          {activeLineLabel && (
            <p className="mt-1 font-mono text-xs font-medium text-teal-800 dark:text-teal-300">
              {activeLineLabel}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Programming language" className="flex items-center gap-1.5">
            {availableLanguages.map((lang, idx) => {
              const isSelected = lang.id === currentLang
              return (
                <button
                  key={lang.id}
                  id={`${baseId}-tab-${lang.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${baseId}-panel-${lang.id}`}
                  onClick={() => {
                    setActiveLang(lang.id)
                    setCopied(false)
                  }}
                  onKeyDown={(event) => handleTabKeyDown(event, idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {copied ? 'Code copied to clipboard' : ''}
      </span>

      <div
        ref={panelRef}
        id={`${baseId}-panel-${currentLang}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${currentLang}`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.stopPropagation()
          }
        }}
        className={`relative mt-2.5 overflow-auto rounded-lg border border-slate-200 bg-slate-50 py-2 font-mono text-xs leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-sm dark:border-slate-800 dark:bg-slate-950 dark:focus-visible:outline-teal-400 ${
          fillHeight ? 'min-h-[240px] flex-1 lg:min-h-0' : ''
        }`}
      >
        {lines.map((lineText, idx) => {
          const lineNumber = idx + 1
          const isActive = activeLineSet.has(lineNumber)
          const tokens = tokenizeCodeLine(lineText, currentLang)

          return (
            <div
              key={lineNumber}
              data-active-line={isActive ? 'true' : undefined}
              aria-current={isActive ? 'step' : undefined}
              className={`flex min-w-max items-baseline px-3 ${
                isActive
                  ? 'border-l-4 border-teal-700 bg-teal-100/70 pl-2 dark:border-teal-400 dark:bg-teal-900/50'
                  : 'border-l-4 border-transparent pl-2'
              }`}
            >
              <span
                aria-hidden="true"
                className={`mr-4 w-6 shrink-0 select-none text-right text-xs ${
                  isActive
                    ? 'font-semibold text-teal-800 dark:text-teal-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {lineNumber}
              </span>
              <code className="whitespace-pre">
                {tokens.map((tok, tIdx) => (
                  <span key={tIdx} className={CODE_TOKEN_CLASSES[tok.type]}>
                    {tok.text}
                  </span>
                ))}
              </code>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default CodeTabs
