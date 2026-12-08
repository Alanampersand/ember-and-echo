export function createGemClink(context) {
  const { sampleRate } = context
  const duration = 0.16
  const clink = context.createBuffer(1, Math.round(duration * sampleRate), sampleRate)
  const samples = clink.getChannelData(0)
  const cycle = 2 * Math.PI

  // A short, bright strike over a softer ring gives the Gem a glassy sound.
  for (let i = 0; i < samples.length; i++) {
    const time = i / sampleRate
    const envelope = Math.min(time * 800, 1) * Math.min((duration - time) * 100, 1)
    const ring = 0.067 * Math.sin(cycle * 1280 * time) * Math.exp(-36 * time)
    const strike = 0.034 * Math.sin(cycle * 2130 * time) * Math.exp(-91 * time)
    samples[i] = envelope * (ring + strike)
  }
  return clink
}
