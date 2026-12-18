import { useEffect, useRef } from 'react'
import { circuit } from './circuit'
import dawn from './dawn.webp'
import detector from './detector.webp'
import dusk from './dusk.webp'
import energy from './energy.webp'

function ease(t) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

export default function Scene({ root, setActive }) {
  const view = useRef(null)
  useEffect(() => {
    const stage = view.current
    const sections = Array.from(root.current.querySelectorAll('section'))
    const [morning, macro, evening, tunnel] = stage.children
    const render = circuit(tunnel.querySelector('canvas'))
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    let dirty = true
    let flight = 0
    let inTunnel = false

    function draw(now) {
      frame = 0
      if (dirty) {
        dirty = false
        const height = stage.clientHeight
        const rects = sections.map(section => section.getBoundingClientRect())
        // The travel distance excludes time spent reading long sections.
        function travel(i) {
          const start = rects[i].bottom
          const end = rects[i + 1].top
          return ease((height - start) / (height + end - start))
        }
        const enter = travel(0)
        const exit = travel(1)
        const [login, about, contact] = sections
        const reveal = t => motion.matches ? 1 : 1 - ease((t - .04) / .16)
        login.style.opacity = reveal(enter)
        about.style.opacity = reveal(1 - enter + exit)
        contact.style.opacity = reveal(1 - exit)
        for (const section of sections) {
          section.style.pointerEvents = Number(section.style.opacity) < .5 ? "none" : ""
        }
        const active = exit > .5 ? 2 : enter > .5 ? 1 : 0
        setActive(active)
        const distance = enter + exit
        const current = distance < 1 ? enter : exit
        const fly = motion.matches ? 0 : ease((current - .24) / .19) * ease((.76 - current) / .19)
        inTunnel = fly > 0
        flight = distance < 1 ? current : 1 - current
        tunnel.style.opacity = fly
        tunnel.hidden = !inTunnel
        stage.parentElement.classList.toggle('solynk-night', fly > .65)
        const fade = t => ease((t - .44) / .12)
        const layers = [morning, macro, evening]
        const opacity = [1 - fade(enter), fade(enter) * (1 - fade(exit)), fade(exit)]
        const zoom = [enter, 1 - enter + exit, 1 - exit]
        layers.forEach((layer, i) => {
          layer.style.opacity = opacity[i]
          layer.style.visibility = opacity[i] ? 'visible' : 'hidden'
          const k = motion.matches ? 0 : ease(zoom[i] / .43)
          // Aim at the roof cell on entry, and the sensor on return.
          const x = i === 1 ? .34 : .805
          const y = i === 1 ? .46 : .61
          const dx = (stage.clientWidth / 2 - layer.offsetLeft - x * layer.offsetWidth) * k
          const shortScreen = Math.max(0, rects[i].height - height)
          const overflow = i === 1 ? 0 : Math.min(shortScreen, Math.max(0, shortScreen + rects[i].top))
          const dy = overflow * (1 - k) + (height / 2 - layer.offsetTop - y * layer.offsetHeight) * k
          layer.style.transformOrigin = x * 100 + '% ' + y * 100 + '%'
          layer.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + (1 + 8 * k * k) + ')'
        })
      }
      if (inTunnel && !document.hidden) {
        render(flight, now)
        frame = requestAnimationFrame(draw)
      }
    }
    function refresh() {
      dirty = true
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(refresh)
    observer.observe(stage)
    sections.forEach(node => observer.observe(node))
    window.addEventListener('scroll', refresh, { passive: true })
    document.addEventListener('visibilitychange', refresh)
    motion.addEventListener('change', refresh)
    refresh()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', refresh)
      document.removeEventListener('visibilitychange', refresh)
      motion.removeEventListener('change', refresh)
      cancelAnimationFrame(frame)
    }
  }, [root, setActive])

  return (
    <div ref={view} className="solynk-stage" aria-hidden="true">
      <div className="solynk-shot solynk-dawn">
        <img src={dawn} fetchPriority="high" alt="" />
        <div className="solynk-sky"><div className="solynk-sun" /></div>
      </div>
      <div className="solynk-shot solynk-macro">
        <img src={detector} alt="" />
        <svg viewBox="0 0 1672 941" fill="none">
          <path d="M812 249 273 717M671 210 36 662M477 164 0 479" />
          <path d="M773 465Q916 508 880 590M556 722Q555 784 624 764" />
          <circle cx="893" cy="677" r="7" fill="white" />
        </svg>
      </div>
      <div className="solynk-shot solynk-dusk"><img src={dusk} alt="" /></div>
      <div className="solynk-tunnel" hidden>
        <img src={energy} alt="" />
        <canvas />
      </div>
    </div>
  )
}
