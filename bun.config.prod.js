import { copyFile } from 'node:fs/promises'

await Bun.build({
  entrypoints: ['./src/index.html'],
  outdir: './dist',
  minify: true,
  target: 'browser'
})

const fontLicenses = ['Neucha-OFL.txt', 'PTSans-OFL.txt']

await Promise.all(fontLicenses.map((file) => copyFile('./src/fonts/' + file, './dist/' + file)))
