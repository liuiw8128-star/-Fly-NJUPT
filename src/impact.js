// 命中时短暂停顿，保留击打音效，不振动镜头。尊重减少动态效果和游戏静音设置。
export function impactFeedback(audio, reduced) {
  let hold = 0,
    noise = null
  function thump(kind, k) {
    const ctx = audio?.()
    if (!ctx) return
    if (!noise || noise.sampleRate !== ctx.sampleRate) {
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.23), ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const at = ctx.currentTime,
      metal = kind === 'block'
    function play(source, gain, length, delay = 0, filter = null) {
      const t = at + delay,
        g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(gain, t + 0.0035)
      g.gain.exponentialRampToValueAtTime(0.0001, t + length)
      if (filter) source.connect(filter).connect(g)
      else source.connect(g)
      g.connect(ctx.destination)
      source.start(t)
      source.stop(t + length + 0.01)
    }
    const low = ctx.createOscillator()
    low.type = metal ? 'triangle' : 'sine'
    low.frequency.setValueAtTime(metal ? 890 : 183 - k * 39, at)
    low.frequency.exponentialRampToValueAtTime(metal ? 295 : 42, at + 0.13)
    play(low, metal ? 0.07 : 0.15 + k * 0.09, 0.14 + 0.042 * k)
    const crack = ctx.createBufferSource(),
      f = ctx.createBiquadFilter()
    crack.buffer = noise
    f.type = 'bandpass'
    f.frequency.value = metal ? 3750 : kind === 'land' ? 480 : 1320
    f.Q.value = 0.65
    play(crack, 0.18 + k * 0.12, metal ? 0.09 : 0.11 + 0.041 * k, 0, f)
    if (k > 0.8) {
      const bass = ctx.createOscillator()
      bass.frequency.value = 58
      play(bass, 0.083, 0.18, 0.021)
    }
  }
  function pulse(kind) {
    const k =
      {
        jab: 0.48,
        cross: 0.94,
        hook: 1.0,
        slide: 1.12,
        kick: 1.03,
        launch: 1.42,
        land: 0.84,
        block: 0.38,
        assist: 0.4,
      }[kind] || 0.65
    thump(kind, k)
    if (reduced) return
    hold = Math.max(hold, 0.006 + 0.024 * k)
  }
  function scaleTime(dt) {
    const stopped = Math.min(hold, dt)
    hold -= stopped
    return dt - 0.76 * stopped
  }
  return {
    pulse,
    scaleTime,
    reset() {
      hold = 0
    },
  }
}
