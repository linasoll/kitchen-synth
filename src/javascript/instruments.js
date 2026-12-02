import { saltHitCounts } from './parts/saltPart.js'
import { platesHitCounts } from './parts/platesPart.js'
import { potKeys } from './parts/potPart.js'

const panCrop = [325.96, 113.65, -201.91, -7.72]

export const instruments = [
  {
    id: 'pans',
    title: 'Сковородки (lead)',
    caption: 'Мелодия',
    clickTarget: 'сковородке',
    settings: ['Громкость', 'Звон', 'Затухание'],
    initialValues: [65, 70, 40]
  },
  {
    id: 'glasses',
    title: 'Бокалы (accent)',
    caption: 'Мелодия',
    clickTarget: 'бокалу',
    settings: ['Громкость', 'Затухание', 'Эхо'],
    initialValues: [60, 30, 20]
  },
  {
    id: 'kettle',
    title: 'Чайник (chords)',
    caption: 'Мелодия',
    clickTarget: 'чайнику',
    settings: ['Громкость', 'Нагрев', 'Мягкость'],
    initialValues: [50, 30, 70]
  },
  {
    id: 'salt',
    title: 'Солонка (hi-hats)',
    caption: 'Ритм',
    clickTarget: 'солонке',
    settings: ['Громкость', 'Частота'],
    settingSteps: { 1: saltHitCounts },
    autoOnlySettings: [1],
    initialValues: [55, 2]
  },
  {
    id: 'plates',
    title: 'Тарелки (drums)',
    caption: 'Ритм',
    clickTarget: 'тарелкам',
    settings: ['Громкость', 'Яркость', 'Частота'],
    settingSteps: { 2: platesHitCounts },
    autoOnlySettings: [2],
    initialValues: [60, 30, 1]
  },
  {
    id: 'pot',
    title: 'Кастрюля (cymbals)',
    caption: 'Ритм',
    clickTarget: 'кастрюле',
    manualHint: [
      `«${potKeys.crash}» — громкий удар, «${potKeys.light.toUpperCase()}» — лёгкий`,
      'Клик по кастрюле чередует удары'
    ],
    settings: ['Громкость'],
    initialValues: [50]
  }
]

export const items = [
  { track: 'pans', key: '1', name: 'Большая сковородка', bounds: [40, 40, 281, 402], crop: panCrop },
  { track: 'pans', key: '2', name: 'Средняя сковородка', bounds: [331.56, 40, 239.881, 344], crop: panCrop },
  { track: 'pans', key: '3', name: 'Маленькая сковородка', bounds: [581.919, 40, 199.082, 285.493], crop: panCrop },
  { track: 'glasses', key: '4', name: 'Левый бокал', bounds: [808, 40, 91, 194], crop: [473.68, 111.11, -52.63, -6.58] },
  { track: 'glasses', key: '5', name: 'Средний бокал', bounds: [917, 40, 111, 194], crop: [388.49, 111.11, -144.3, -6.58] },
  { track: 'glasses', key: '6', name: 'Правый бокал', bounds: [1034, 40, 111, 194], crop: [388.49, 111.11, -254.7, -6.58] },
  { track: 'kettle', key: '7', name: 'Чайник', bounds: [1172, 40, 228, 223], crop: [117.82, 110, -5.14, -5.31] },
  { track: 'salt', key: '8', name: 'Солонка', bounds: [555, 369, 90, 111], crop: [162.14, 119.22, -29.29, -11.62] },
  { track: 'plates', key: '9', name: 'Стопка тарелок', bounds: [770, 302, 287, 178], crop: [118.62, 127.57, -9.31, -17.28] },
  { track: 'pot', key: potKeys.crash, alternateKey: potKeys.light, name: 'Кастрюля', bounds: [1108, 287, 292, 193], crop: [114.69, 115.49, -7.23, -9.51] }
]
