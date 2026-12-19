// Sample just the first snow frame before WebGL swaps its buffers. Ignore HUD
// elements, sky highlights and isolated bright pixels. Never read every frame.
export function washedOut(canvas) {
  try {
    const thumb = document.createElement('canvas')
    thumb.width = 40
    thumb.height = 24
    const ctx = thumb.getContext('2d')
    ctx.drawImage(canvas, 0, 0, thumb.width, thumb.height)
    const rgba = ctx.getImageData(0, 0, thumb.width, thumb.height).data
    let white = 0
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i] > 241 && rgba[i + 1] > 241 && rgba[i + 2] > 241 && rgba[i + 3] > 245) white++
    }
    return white > thumb.width * thumb.height * 0.88
  } catch {
    // Some browsers block pixel readback. Continue without the optional probe.
    return false
  }
}
