import pans from '../../assets/images/frying-pans.png'
import glasses from '../../assets/images/wine-glasses.png'
import kettle from '../../assets/images/kettle.png'
import salt from '../../assets/images/salt-shaker.png'
import plates from '../../assets/images/stacked-plates.png'
import pot from '../../assets/images/stockpot.png'
import { items } from '../../javascript/instruments.js'

const images = { pans, glasses, kettle, salt, plates, pot }

export default function KitchenInstrumentStage({ activeKeys, onPlay }) {
  return (
    <section className="kitchen-scene" aria-label="Кухонные инструменты">
      {items.map((item) => {
        const [left, top, width, height] = item.bounds
        const [imageWidth, imageHeight, imageLeft, imageTop] = item.crop

        return (
          <button
            key={item.key}
            type="button"
            className="kitchen-item"
            data-track={item.track}
            data-active={activeKeys.has(item.key)}
            aria-label={item.name}
            aria-keyshortcuts={item.alternateKey ? item.key + ' ' + item.alternateKey.toUpperCase() : item.key}
            style={{
              left: (left / 1440) * 100 + '%',
              top: (top / 520) * 100 + '%',
              width: (width / 1440) * 100 + '%',
              height: (height / 520) * 100 + '%'
            }}
            onClick={() => onPlay(item)}
          >
            <span className="kitchen-item__art">
              <img
                alt=""
                draggable={false}
                src={images[item.track]}
                style={{
                  width: imageWidth + '%',
                  height: imageHeight + '%',
                  left: imageLeft + '%',
                  top: imageTop + '%'
                }}
              />
            </span>
          </button>
        )
      })}
    </section>
  )
}
