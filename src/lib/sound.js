let audioContext = null

function getAudioContext() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()
    } catch {
      return null
    }
  }
  return audioContext
}

function playTone(frequency, duration = 0.1, type = 'sine', volume = 0.1) {
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') ctx.resume()
  
  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()
  
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime)
  
  gainNode.gain.setValueAtTime(volume, ctx.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  
  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)
  
  oscillator.start(ctx.currentTime)
  oscillator.stop(ctx.currentTime + duration)
}

export const SoundManager = {
  enabled: true,
  
  setEnabled(enabled) {
    this.enabled = enabled
  },
  
  move() {
    if (!this.enabled) return
    playTone(440, 0.06, 'sine', 0.05)
  },
  
  merge(value) {
    if (!this.enabled) return
    const baseFreq = 300 + Math.min(Math.log2(value) * 50, 500)
    playTone(baseFreq, 0.1, 'square', 0.06)
    setTimeout(() => playTone(baseFreq * 1.5, 0.08, 'sine', 0.05), 40)
  },
  
  newTile() {
    if (!this.enabled) return
    playTone(660, 0.08, 'triangle', 0.04)
  },
  
  win() {
    if (!this.enabled) return
    const notes = [523, 659, 784, 1047]
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.2, 'sine', 0.08), i * 120)
    })
  },
  
  lose() {
    if (!this.enabled) return
    const notes = [400, 350, 300, 200]
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.25, 'sawtooth', 0.06), i * 150)
    })
  },
  
  undo() {
    if (!this.enabled) return
    playTone(520, 0.08, 'sine', 0.04)
    setTimeout(() => playTone(420, 0.08, 'sine', 0.04), 60)
  }
}
