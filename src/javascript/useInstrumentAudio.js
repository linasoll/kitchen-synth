import { useEffect, useRef, useState } from 'react'
import { getContext } from 'tone'

export default function useInstrumentAudio(createVoice, values, onAutoHit, loadSample) {
  const voice = useRef(null)
  const request = useRef(0)
  const latestValues = useRef(values)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    latestValues.current = values
    voice.current?.setControls(values)
  }, [values])

  useEffect(() => () => {
    request.current += 1
    voice.current?.dispose()
    voice.current = null
  }, [])

  async function withAudio(action) {
    const currentRequest = request.current

    try {
      const context = getContext()
      if (context.state !== 'running') await context.resume()
      if (request.current !== currentRequest) return

      if (!voice.current) {
        const sample = loadSample ? await loadSample() : undefined
        if (request.current !== currentRequest) return
        if (!voice.current) {
          voice.current = createVoice(latestValues.current, onAutoHit, sample)
          voice.current.setControls(latestValues.current)
        }
      }

      return action(voice.current)
    } catch {
      if (request.current === currentRequest) setPlaying(false)
    }
  }

  function stop() {
    request.current += 1
    voice.current?.stop()
    setPlaying(false)
  }

  function start() {
    setPlaying(true)
    return withAudio((synth) => {
      synth.start()
      return true
    })
  }

  function play(key) {
    void withAudio((synth) => synth.play(key))
  }

  return { playing, play, stop, start, prepare: () => withAudio(() => true) }
}
