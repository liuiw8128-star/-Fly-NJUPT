// Four corners clockwise from the upper left, in source pixels.
export function project(src, pts, dest, W, H) {
  const [a, b, c, d] = pts
  const X = b[0] - c[0],
    Y = b[1] - c[1],
    U = d[0] - c[0],
    V = d[1] - c[1]
  const I = a[0] - b[0] + c[0] - d[0],
    J = a[1] - b[1] + c[1] - d[1],
    det = X * V - Y * U
  if (Math.abs(det) < 0.000001) throw Error('crop')
  const g = (I * V - J * U) / det,
    h = (X * J - Y * I) / det
  const m = b[0] * (1 + g) - a[0],
    n = d[0] * (1 + h) - a[0],
    p = b[1] * (1 + g) - a[1],
    q = d[1] * (1 + h) - a[1]
  const { width: w, height: l, data: s } = src
  const out = dest.createImageData(W, H),
    pixels = out.data
  for (let j = 0, k = 0; j < H; j++) {
    const v = (j + 0.5) / H
    for (let i = 0; i < W; i++, k += 4) {
      const u = (i + 0.5) / W,
        z = 1 / (1 + g * u + h * v)
      const x = Math.min(w - 1.001, Math.max(0, (m * u + n * v + a[0]) * z - 0.5))
      const y = Math.min(l - 1.001, Math.max(0, (p * u + q * v + a[1]) * z - 0.5))
      const ix = x | 0,
        iy = y | 0,
        dx = x - ix,
        dy = y - iy,
        t = (iy * w + ix) * 4,
        r = t + w * 4
      for (let f = 0; f < 3; f++)
        pixels[k + f] =
          (s[t + f] * (1 - dx) + s[t + 4 + f] * dx) * (1 - dy) +
          (s[r + f] * (1 - dx) + s[r + 4 + f] * dx) * dy
      pixels[k + 3] = 255
    }
  }
  return out
}
