// A moving camera inside a curved cylindrical field of conducting tracks.
// Coordinates are in world units. Only the visible depth interval is projected.
export function circuit(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const sparks = ['#6eeaff', '#ffae55'].map(color => {
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 64
    const c = sprite.getContext('2d')
    const glow = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    glow.addColorStop(0, '#fff')
    glow.addColorStop(.12, color)
    glow.addColorStop(.35, color + '55')
    glow.addColorStop(1, color + '00')
    c.fillStyle = glow
    c.fillRect(0, 0, 64, 64)
    return sprite
  })
  return (progress, time) => {
    const ratio = Math.min(1.5, window.devicePixelRatio, 1800 / canvas.clientWidth)
    const w = Math.round(canvas.clientWidth * ratio)
    const h = Math.round(canvas.clientHeight * ratio)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const camera = progress * 32
    const focal = Math.max(w, h) * .65
    const cx = w * (.5 + .14 * Math.sin(progress * 5))
    const cy = h * (.5 + .09 * Math.cos(progress * 6))
    const warm = 1 - progress
    function point(angle, radius, z) {
      const d = z - camera
      const scale = focal / d
      const twist = angle + .045 * z - .7 * progress
      return [
        cx + scale * (Math.cos(twist) * radius + .5 * Math.sin(d * .4)),
        cy + scale * (Math.sin(twist) * radius + .35 * Math.sin(d * .6)),
        scale,
      ]
    }
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 112; i++) {
      const a = i * Math.PI / 56
      const gold = (i * 37 % 113) / 113 < .18 + warm * .6
      ctx.strokeStyle = gold ? '#ffac56' : '#40caff'
      ctx.lineWidth = (i % 6 === 0 ? 1.45 : .65) * ratio
      ctx.globalAlpha = .24 + .25 * Math.sin(i * 34) ** 2
      ctx.beginPath()
      for (let j = Math.floor(camera) + 1; j < camera + 18; j++) {
        const turn = Math.sin(Math.floor((j + i) / 3) * 17 + i) * .045
        const [x, y] = point(a + turn, 1.6, j)
        ctx.lineTo(x, y)
        const [u, v] = point(a + turn, 1.6, j + .72)
        ctx.lineTo(u, v)
      }
      ctx.stroke()
      ctx.globalAlpha = .95
      for (let n = 0; n < 5; n++) {
        const z = 1 + ((i * 7.27 + n * 3.1 + 1000 - (camera + time * .0011) % 15) % 15)
        const [x, y, s] = point(a, n ? 1.6 : .25 + i % 9 * .14, z + camera)
        const size = Math.min(125, 5 + s * (n ? .082 : .15))
        ctx.drawImage(sparks[Number(gold)], x - size / 2, y - size / 2, size, size)
      }
    }
    ctx.drawImage(sparks[0], cx - w * .23, cy - w * .23, w * .46, w * .46)
  }
}
