import { useCallback, useEffect, useId, useState } from 'react'
import { cleanTextForSpeech } from '../utils/textToSpeech'

const SPEECH_CHANGE_EVENT = 'tea-speech-change'

const browserSupportsSpeech = () => typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

export default function useTextToSpeech({ initialRate = 1 } = {}) {
  const ownerId = useId()
  const isSupported = browserSupportsSpeech()
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [rate, setRate] = useState(initialRate)

  const resetState = useCallback(() => {
    setIsSpeaking(false)
    setIsPaused(false)
  }, [])

  const announceOwner = useCallback((activeOwner) => {
    window.dispatchEvent(new CustomEvent(SPEECH_CHANGE_EVENT, { detail: activeOwner }))
  }, [])

  const stop = useCallback(() => {
    if (!isSupported) return
    window.speechSynthesis.cancel()
    resetState()
    announceOwner(null)
  }, [announceOwner, isSupported, resetState])

  const speak = useCallback((value) => {
    if (!isSupported) return false
    const text = cleanTextForSpeech(value)
    if (!text) return false

    window.speechSynthesis.cancel()
    announceOwner(ownerId)
    const utterance = new window.SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID'
    utterance.rate = rate
    const indonesianVoice = window.speechSynthesis.getVoices()
      .find((voice) => voice.lang?.toLowerCase().startsWith('id'))
    if (indonesianVoice) utterance.voice = indonesianVoice
    utterance.onstart = () => { setIsSpeaking(true); setIsPaused(false) }
    utterance.onend = resetState
    utterance.onerror = resetState
    window.speechSynthesis.speak(utterance)
    return true
  }, [announceOwner, isSupported, ownerId, rate, resetState])

  const pause = useCallback(() => {
    if (!isSupported || !isSpeaking || isPaused) return
    window.speechSynthesis.pause()
    setIsPaused(true)
  }, [isPaused, isSpeaking, isSupported])

  const resume = useCallback(() => {
    if (!isSupported || !isPaused) return
    window.speechSynthesis.resume()
    setIsPaused(false)
    setIsSpeaking(true)
  }, [isPaused, isSupported])

  useEffect(() => {
    if (!isSupported) return undefined
    const syncOwner = (event) => {
      if (event.detail !== ownerId) resetState()
    }
    window.addEventListener(SPEECH_CHANGE_EVENT, syncOwner)
    return () => {
      window.removeEventListener(SPEECH_CHANGE_EVENT, syncOwner)
      window.speechSynthesis.cancel()
      announceOwner(null)
    }
  }, [announceOwner, isSupported, ownerId, resetState])

  return { speak, pause, resume, stop, isSpeaking, isPaused, rate, setRate, isSupported }
}
