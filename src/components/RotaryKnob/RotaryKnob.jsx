import { useRef } from 'react'
import face from '../../assets/images/knob-face.svg'

const min = 0
const dragDistance = 140

export default function RotaryKnob({ label, accessibleLabel, value, onChange, steps }) {
  const drag = useRef(null)
  const max = steps ? steps.length - 1 : 100
  const current = steps?.[value] ?? value
  const valueText = steps ? current + ' за такт' : value + '%'
  const pageStep = steps ? 1 : 10
  const angle = -140 + (value / max) * 280

  function setValue(nextValue) {
    onChange(Math.min(max, Math.max(min, Math.round(nextValue))))
  }

  function startDrag(event) {
    if (event.button !== 0) return
    event.currentTarget.focus()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointerId: event.pointerId, y: event.clientY, value }
  }

  function moveDrag(event) {
    if (drag.current?.pointerId !== event.pointerId) return
    setValue(drag.current.value + ((drag.current.y - event.clientY) / dragDistance) * max)
  }

  function endDrag(event) {
    if (drag.current?.pointerId === event.pointerId) drag.current = null
  }

  function handleKey(event) {
    const values = {
      ArrowUp: value + 1,
      ArrowRight: value + 1,
      ArrowDown: value - 1,
      ArrowLeft: value - 1,
      PageUp: value + pageStep,
      PageDown: value - pageStep,
      Home: min,
      End: max
    }

    if (!Object.hasOwn(values, event.key)) return
    event.preventDefault()
    setValue(values[event.key])
  }

  return (
    <div className="knob">
      <span className="knob__label">{label}{steps && ' · ' + current}</span>
      <div
        className="knob__dial"
        role="slider"
        tabIndex={0}
        aria-label={accessibleLabel}
        aria-valuemin={steps?.[0] ?? min}
        aria-valuemax={steps?.[max] ?? max}
        aria-valuenow={current}
        aria-valuetext={valueText}
        title={label + ': ' + valueText}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={handleKey}
      >
        <img src={face} alt="" width="80" height="80" draggable={false} />
        <span className="knob__marker" style={{ transform: 'rotate(' + angle + 'deg)' }} />
      </div>
    </div>
  )
}
