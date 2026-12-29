import ControlButton from '../components/ControlButton/ControlButton.jsx'
import { seekComposition, startComposition, stopComposition } from '../javascript/synth/autoPart.js'
import { hitsAt, totalBars, totalSteps } from '../javascript/arrangement.js'
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import KitchenInstrumentStage from '../components/KitchenInstrumentStage/KitchenInstrumentStage.jsx'
import InstrumentSettings from '../components/InstrumentSettings/InstrumentSettings.jsx'
import { instruments, items } from '../javascript/instruments.js'
import useInstrumentAudio from '../javascript/useInstrumentAudio.js'
import { createPansVoice } from '../javascript/synth/pans.js'
import { createGlassesVoice } from '../javascript/synth/glasses.js'
import { createKettleVoice } from '../javascript/synth/kettle.js'
import { createSaltVoice, loadSaltSample } from '../javascript/synth/salt.js'
import { createPlatesVoice } from '../javascript/synth/plates.js'
import { createPotVoice, loadPotSamples } from '../javascript/synth/pot.js'

const initialSettings = Object.fromEntries(
  instruments.map(({ id, initialValues }) => [id, { mode: 'auto', values: initialValues }])
)

export default function KitchenSynth() {
  const [settings, setSettings] = useState(initialSettings)
  const [activeKeys, setActiveKeys] = useState(() => new Set())
  const pulseTimers = useRef(new Map())

  const flashByKey = useCallback((key) => {
    if (!key) return
    const timers = pulseTimers.current
    clearTimeout(timers.get(key))
    setActiveKeys((previous) => previous.has(key) ? previous : new Set(previous).add(key))

    timers.set(key, setTimeout(() => {
      timers.delete(key)
      setActiveKeys((previous) => {
        const next = new Set(previous)
        next.delete(key)
        return next
      })
    }, 170))
  }, [])

  const pans = useInstrumentAudio(createPansVoice, settings.pans.values, flashByKey)
  const glasses = useInstrumentAudio(createGlassesVoice, settings.glasses.values, flashByKey)
  const kettle = useInstrumentAudio(createKettleVoice, settings.kettle.values, flashByKey)
  const salt = useInstrumentAudio(createSaltVoice, settings.salt.values, flashByKey, loadSaltSample)
  const plates = useInstrumentAudio(createPlatesVoice, settings.plates.values, flashByKey)
  const pot = useInstrumentAudio(createPotVoice, settings.pot.values, flashByKey, loadPotSamples)
  const audio = { pans, glasses, kettle, salt, plates, pot }

  const [step, setStep] = useState(null)
  const [startStep, setStartStep] = useState(0)
  const position = step === null || step < 0 ? startStep : step
  const bar = step === null ? null : Math.floor(step / 16) + 1
  const session = useRef(0)
  const rhythmOverrides = useRef(new Map())
  const loading = step === -1

  useEffect(() => () => {
    session.current++
    stopComposition()
  }, [])

  function stopAll() {
    session.current++
    instruments.forEach(({ id }) => {
      if (settings[id].mode === 'auto') audio[id].stop()
    })
    stopComposition()
    rhythmOverrides.current.clear()
    setStep(null)
  }

  async function toggleComposition() {
    const wasRunning = bar !== null
    stopAll()
    if (wasRunning) {
      setStartStep(0)
      return
    }

    const token = session.current
    const automatic = instruments.filter(({ id }) => settings[id].mode === 'auto')
    setStep(-1)
    const ready = await Promise.all(Object.values(audio).map((track) => track.prepare()))
    if (session.current !== token) return
    if (!ready.every(Boolean)) {
      stopAll()
      return
    }

    startComposition((currentStep) => {
      if (session.current === token) setStep(currentStep)
    }, rhythmOverrides.current, startStep)
    automatic.forEach(({ id }) => audio[id].start())
  }

  function changePosition(event) {
    const target = event.currentTarget.valueAsNumber
    if (step === null) {
      setStartStep(target)
      return
    }
    seekComposition(target)
    setStep(target)
  }

  function playItem(item, shortcut) {
    flashByKey(item.key)
    const soundKey = shortcut ?? (item.alternateKey ? undefined : item.key)
    if (settings[item.track].mode === 'manual') audio[item.track].play(soundKey)
  }

  const playFromKeyboard = useEffectEvent(playItem)

  useEffect(() => {
    function handleKey(event) {
      if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target.closest?.('input:not([type="range"]), textarea, select, [contenteditable]')) return

      const typed = event.code.startsWith('Digit') ? event.code.slice(5) : event.key.toLowerCase()
      const physical = event.code.startsWith('Key') ? event.code.slice(3).toLowerCase() : null
      const item = items.find(({ key, alternateKey }) =>
        key === typed || (alternateKey && (alternateKey === typed || alternateKey === physical))
      )
      if (item) {
        event.preventDefault()
        playFromKeyboard(item, item.key === typed ? item.key : item.alternateKey)
      }
    }

    const timers = pulseTimers.current
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  function setMode(id, mode) {
    if (loading || settings[id].mode === mode) return
    audio[id].stop()
    if (mode === 'auto' && bar > 0) void audio[id].start()
    setSettings((previous) => ({
      ...previous,
      [id]: { ...previous[id], mode }
    }))
  }

  function setValue(id, index, value) {
    const steps = instruments.find((instrument) => instrument.id === id).settingSteps?.[index]
    if (bar > 0 && steps) rhythmOverrides.current.set(id, steps[value])
    setSettings((previous) => {
      const track = previous[id]
      return {
        ...previous,
        [id]: { ...track, values: track.values.with(index, value) }
      }
    })
  }

  function displayedSettings({ id, autoOnlySettings, settingSteps }) {
    const track = settings[id]
    if (!bar || !autoOnlySettings || !audio[id].playing || rhythmOverrides.current.has(id)) return track
    const hits = hitsAt(id, bar)
    if (!hits) return track
    const [index] = autoOnlySettings
    return { ...track, values: track.values.with(index, settingSteps[index].indexOf(hits)) }
  }

  return (
    <main className="kitchen" aria-label="Kitchen Synth">
      <KitchenInstrumentStage activeKeys={activeKeys} onPlay={playItem} />
      <div className="composition">
        <ControlButton className="composition__button" onClick={toggleComposition}>
          {bar === null ? 'Запустить композицию' : 'Остановить композицию'}
        </ControlButton>
        <input
          type="range"
          className="composition__progress"
          aria-label="Позиция композиции"
          aria-valuetext={`Такт ${Math.floor(position / 16) + 1} из ${totalBars}`}
          min={0}
          max={totalSteps - 1}
          value={position}
          disabled={loading}
          onChange={changePosition}
          style={{ '--played': (position / (totalSteps - 1)) * 100 + '%' }}
        />
      </div>
      <section className="instrument-mixer" aria-label="Настройки партий">
        {instruments.map((instrument) => (
          <InstrumentSettings
            key={instrument.id}
            instrument={instrument}
            settings={displayedSettings(instrument)}
            onMode={setMode}
            onSetting={setValue}
          />
        ))}
      </section>
    </main>
  )
}
