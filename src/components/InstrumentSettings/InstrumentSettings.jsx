import ControlButton from '../ControlButton/ControlButton.jsx'
import ToggleButtonSet from '../ToggleButtonSet/ToggleButtonSet.jsx'
import RotaryKnob from '../RotaryKnob/RotaryKnob.jsx'
import { items } from '../../javascript/instruments.js'

const modes = [
  { id: 'auto', label: 'Авто' },
  { id: 'manual', label: 'Играть самому' }
]

export default function InstrumentSettings({ instrument, settings, autoPlayback, onMode, onSetting }) {
  const { id, title, caption, clickTarget } = instrument
  const keys = items.filter(({ track }) => track === id).map(({ key }) => key)
  const keyLabel = keys.length === 1 ? 'Клавиша' : 'Клавиши'
  const [keyHint, clickHint] = instrument.manualHint ?? [
    keyLabel + ' «' + keys.join('-') + '» на клавиатуре',
    'или клик по ' + clickTarget
  ]
  const titleId = id + '-title'

  return (
    <section className="instrument-settings" aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      <div className="instrument-settings__mode">
        <p>{caption}</p>
        <div className="instrument-settings__mode-row">
          <ToggleButtonSet
            label={'Режим · ' + title}
            options={modes}
            value={settings.mode}
            onChange={(mode) => onMode(id, mode)}
          />
          {settings.mode === 'manual' && (
            <p className="instrument-settings__hint">
              {keyHint}
              <br />
              {clickHint}
            </p>
          )}
          {settings.mode === 'auto' && (
            <ControlButton className="instrument-settings__transport" onClick={autoPlayback.toggle}>
              {autoPlayback.playing ? 'Остановить' : 'Запустить'}
            </ControlButton>
          )}
        </div>
      </div>
      <div className="instrument-settings__knobs">
        {instrument.settings.map((label, index) => {
          if (settings.mode === 'manual' && instrument.autoOnlySettings?.includes(index)) return null

          return (
            <RotaryKnob
              key={label}
              label={label}
              accessibleLabel={label + ' · ' + title}
              value={settings.values[index]}
              steps={instrument.settingSteps?.[index]}
              onChange={(value) => onSetting(id, index, value)}
            />
          )
        })}
      </div>
    </section>
  )
}
