// 绘制开源版纹理图集。uv.js 同时定义绘图区和模型的取样区。
import { uv } from './uv.js'
export function drawAtlas(sheet) {
  const g = sheet.getContext('2d')
  function block(x, y, w, h, color) {
    g.fillStyle = color
    g.fillRect(x, y, w, h)
  }
  block(0, 0, 1536, 1024, '#d4d4cd')
  for (const [name, [x, y, w, h]] of Object.entries(uv)) {
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    const stone = g.createLinearGradient(0, 0, 0, h)
    stone.addColorStop(0, '#aaaeb2')
    stone.addColorStop(0.12, '#f2ede2')
    stone.addColorStop(1, '#babec3')
    block(0, 0, w, h, stone)
    for (let j = 0; j < h; j += 28) block(0, j, w, 1, '#6b717735')
    if (name === 'title') {
      block(0, 0, w, h, '#274161')
      g.fillStyle = '#fff6dd'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = 'bold 98px "Songti SC","SimSun",serif'
      g.fillText('图 书 馆', w / 2, h / 2)
    } else {
      const [cols, rows, pad, gap] = {
        glass: [14, 7, 2, 3],
        curve: [16, 2, 9, 5],
        pillar: [1, 12, 45, 6],
        upper: [12, 1, 22, 11],
        wing: [8, 4, 10, 8],
        inner: [3, 5, 9, 7],
        top: [8, 1, 19, 8],
        base: [8, 1, 9, 7],
      }[name]
      const dx = (w - 2 * pad) / cols,
        dy = (h - 2 * pad) / rows
      const glass = g.createLinearGradient(0, 0, w * 0.4, h)
      glass.addColorStop(0, '#8bb4cf')
      glass.addColorStop(0.44, '#396281')
      glass.addColorStop(0.72, '#6587a1')
      glass.addColorStop(1, '#284358')
      for (let a = 0; a < cols; a++)
        for (let b = 0; b < rows; b++) {
          const left = pad + a * dx + gap / 2,
            top = pad + b * dy + gap / 2
          block(left, top, dx - gap, dy - gap, '#22374a')
          block(left + 2, top + 4, dx - gap - 4, dy - gap - 6, glass)
          if ((a * 31 + b * 7) % 5 === 1)
            block(left + 2, top + 4, dx - gap - 4, dy - gap - 6, '#bbdbed33')
          block(left, top + dy * 0.29, dx - gap, 1.6, '#bdd2e0aa')
        }
    }
    g.restore()
  }
  return sheet
}
