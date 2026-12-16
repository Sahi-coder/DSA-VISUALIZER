import { useEffect, useState } from 'react'

const BASE_INTERVAL_MS = 600

/**
 * Plays through a precomputed list of algorithm step objects.
 */
export function useStepPlayer(steps, options = {}) {
  const { autoPlay = false } = options
  const [prevSteps, setPrevSteps] = useState(steps)
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(() => autoPlay && steps.length > 1)
  const [speed, setSpeed] = useState(1)

  // Reset playback state immediately when a new step sequence arrives
  if (steps !== prevSteps) {
    setPrevSteps(steps)
    setStepIndex(0)
    setIsPlaying(autoPlay && steps.length > 1)
  }

  const totalSteps = steps.length
  const safeIndex = Math.min(stepIndex, Math.max(totalSteps - 1, 0))
  const currentStep = steps[safeIndex] ?? null
  const isAtStart = safeIndex === 0
  const isAtEnd = totalSteps === 0 || safeIndex >= totalSteps - 1
  const playingNow = isPlaying && !isAtEnd

  useEffect(() => {
    if (!playingNow) {
      return undefined
    }

    const delayMs = Math.round(BASE_INTERVAL_MS / speed)
    const timerId = setTimeout(() => {
      const next = Math.min(safeIndex + 1, totalSteps - 1)
      setStepIndex(next)
      if (next >= totalSteps - 1) {
        setIsPlaying(false)
      }
    }, delayMs)

    return () => clearTimeout(timerId)
  }, [playingNow, speed, safeIndex, totalSteps])

  function play() {
    if (totalSteps <= 1) return
    if (isAtEnd) {
      setStepIndex(0)
    }
    setIsPlaying(true)
  }

  function pause() {
    setIsPlaying(false)
  }

  function togglePlay() {
    if (playingNow) {
      pause()
    } else {
      play()
    }
  }

  function stepForward() {
    setIsPlaying(false)
    setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1))
  }

  function stepBackward() {
    setIsPlaying(false)
    setStepIndex((prev) => Math.max(prev - 1, 0))
  }

  function reset() {
    setIsPlaying(false)
    setStepIndex(0)
  }

  return {
    currentStep,
    stepIndex: safeIndex,
    totalSteps,
    isPlaying: playingNow,
    isAtStart,
    isAtEnd,
    speed,
    setSpeed,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
  }
}
