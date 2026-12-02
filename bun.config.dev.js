import index from './src/index.html'

const samples = ['closed-hi-hat.wav', 'pot-crash.wav', 'pot-light.wav']
const sampleRoutes = Object.fromEntries(samples.map((name) => [
  '/src/assets/samples/' + name,
  Bun.file(new URL('./src/assets/samples/' + name, import.meta.url))
]))

const server = Bun.serve({
  port: 3000,
  routes: {
    '/': index,
    ...sampleRoutes
  }
})

console.log(`Listening on ${server.url}`)
