import house from './house.webp'
import portrait from "./portrait.webp"
import './home.css'

function Panel({ side, href, children, path }) {
  return (
    <a className={`panel ${side}`} href={href}>
      <span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={path} />
        </svg>
        {children}
        <b aria-hidden="true" />
      </span>
    </a>
  )
}

export default function Home() {
  return (
    <section className="home" aria-label="SolarGuard">
      <div className="model">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={portrait} />
          <img src={house} alt="A solar-powered home overlooking the mountains" fetchPriority="high" />
        </picture>
        <div className="sun" aria-hidden="true" />
        <Panel side="left" href="#/fault-detection" path="M2 12h5l3-9 4 18 3-9h5">
          Fault Detection
        </Panel>
        <Panel side="right" href="#/manage" path="M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z">
          Manage
        </Panel>
      </div>
    </section>
  )
}
