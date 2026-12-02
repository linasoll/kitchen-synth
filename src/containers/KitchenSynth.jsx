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

  function playItem(item, shortcut) {
    flashByKey(item.key)
    const soundKey = shortcut ?? (item.alternateKey ? undefined : item.key)
    if (settings[item.track].mode === 'manual') audio[item.track].play(soundKey)
  }

  const playFromKeyboard = useEffectEvent(playItem)

  useEffect(() => {
    function handleKey(event) {
      if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target.closest?.('input, textarea, select, [contenteditable]')) return

      const typed = event.key.toLowerCase()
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
    if (settings[id].mode === mode) return
    audio[id].stop()
    setSettings((previous) => ({
      ...previous,
      [id]: { ...previous[id], mode }
    }))
  }

  function setValue(id, index, value) {
    setSettings((previous) => {
      const track = previous[id]
      return {
        ...previous,
        [id]: { ...track, values: track.values.with(index, value) }
      }
    })
  }

  return (
    <main className="kitchen" aria-label="Kitchen Synth">
      <KitchenInstrumentStage activeKeys={activeKeys} onPlay={playItem} />
      <section className="instrument-mixer" aria-label="Настройки партий">
        {instruments.map((instrument) => (
          <InstrumentSettings
            key={instrument.id}
            instrument={instrument}
            settings={settings[instrument.id]}
            autoPlayback={audio[instrument.id]}
            onMode={setMode}
            onSetting={setValue}
          />
        ))}
      </section>
    </main>
  )
}
