import { copyFile } from 'node:fs/promises'

await Bun.build({
  entrypoints: ['./src/index.html'],
  outdir: './docs',
  minify: true,
  target: 'browser'
})
