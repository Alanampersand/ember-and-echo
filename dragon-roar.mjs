export function createDragonRoar(context, name) {
  const isEcho = name === 'echo'
  const isDistressed = name === 'distressed'
  const duration = isDistressed ? 0.64 : isEcho ? 0.56 : 1.08
  const volume = isDistressed ? 0.10 : isEcho ? 0.22 : 0.34
  const highHarmonic = isDistressed ? 0.06 : 0.10
  const { sampleRate } = context
  const roar = context.createBuffer(1, Math.round(duration * sampleRate), sampleRate)
  const samples = roar.getChannelData(0)
  const cycle = 2 * Math.PI
  const airSmoothing = 1 - Math.exp(-cycle * 1350 / sampleRate)
  const rumbleSmoothing = 1 - Math.exp(-cycle * 180 / sampleRate)
  let phase = 0
  let air = 0
  let rumble = 0

  for (let i = 0; i < samples.length; i++) {
    const time = i / sampleRate
    const progress = i / (samples.length - 1)
    const swell = Math.sin(Math.PI * progress)
    const pitch = isDistressed
      ? 168 + 75 * Math.sin(cycle * progress ** 0.75) - 24 * progress
      : 92 + 29 * swell - 15 * progress
    const flutter = Math.sin(cycle * 22 * time) + 0.35 * Math.sin(cycle * 37 * time)
    phase += cycle * (pitch + 4 * flutter) / sampleRate

    // Low, slightly rough harmonics give both roars the same voice.
    const voice = 0.32 * Math.sin(phase) + 0.23 * Math.sin(2 * phase)
      + 0.15 * Math.sin(3 * phase + flutter) + highHarmonic * Math.sin(5 * phase)
    const growl = voice * (0.46 + 0.54 * swell) * (0.82 + 0.18 * flutter)

    // Filtered breath swells around the growl and trails off like a puff of flame.
    air += airSmoothing * (2 * Math.random() - 1 - air)
    rumble += rumbleSmoothing * (air - rumble)
    const flame = (air - rumble) * (0.72 + 0.18 * flutter)
    const breath = flame * Math.sin(Math.PI * progress ** 1.4)
    samples[i] = volume * (growl * swell + breath)
  }
  return roar
}
