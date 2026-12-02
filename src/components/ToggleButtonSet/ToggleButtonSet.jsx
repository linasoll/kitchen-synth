import ControlButton from '../ControlButton/ControlButton.jsx'

export default function ToggleButtonSet({ label, options, value, onChange }) {
  return (
    <div className="toggle-button-set" role="group" aria-label={label}>
      {options.map(({ id, label }) => (
        <ControlButton key={id} aria-pressed={value === id} onClick={() => onChange(id)}>
          {label}
        </ControlButton>
      ))}
    </div>
  )
}
