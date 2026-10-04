import { useState } from 'react'
import { CONTEXT_LAYERS } from '../data/mock'

const nodes = Array.from({ length: 92 }, (_, index) => {
  const y = 1 - 2 * (index + .5) / 92
  const radius = Math.sqrt(1 - y * y)
  const angle = index * Math.PI * (3 - Math.sqrt(5))
  const z = Math.sin(angle) * radius
  return { x: 240 + Math.cos(angle) * radius * 174, y: 250 - y * 174, z }
})
const links = nodes.flatMap((node, index) => [index + 1, index + 5, index + 11]
  .filter(target => target < nodes.length && (index + target) % 3 !== 0)
  .map(target => ({ from: node, to: nodes[target], opacity: .12 + ((node.z + nodes[target].z + 2) / 4) * .32 })))

function ContextGraph({ active }: { active: string }) {
  return <div className="context-graph" aria-label="Connected map of code and workflow context" role="img">
    <svg viewBox="0 0 480 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs><radialGradient id="graphGlow"><stop offset="0" stopColor="#f1642e" stopOpacity=".16"/><stop offset=".72" stopColor="#17171c" stopOpacity="0"/></radialGradient></defs>
      <circle cx="240" cy="250" r="213" fill="url(#graphGlow)"/>
      <circle className="context-orbit orbit-one" cx="240" cy="250" r="181" fill="none" stroke="#70e7aa" strokeWidth="1.5" strokeDasharray="8 7"/>
      <circle className="context-orbit orbit-two" cx="240" cy="250" r="168" fill="none" stroke="#7088ff" strokeWidth="1.5" strokeDasharray="3 8"/>
      <circle cx="240" cy="250" r="154" fill="#111116" stroke="#f1642e" strokeOpacity=".48"/>
      <g className="graph-links">{links.map((link, index) => <line key={index} x1={link.from.x} y1={link.from.y} x2={link.to.x} y2={link.to.y} stroke="#84818d" strokeOpacity={link.opacity} strokeWidth=".8"/>)}</g>
      <g>{nodes.map((node, index) => <circle key={index} cx={node.x} cy={node.y} r={index % 9 === 0 ? 2.7 : 1.7} fill={index % 13 === 0 ? '#f1642e' : '#777581'} fillOpacity={.3 + (node.z + 1) * .26}/>)}</g>
      <circle cx="240" cy="250" r="34" fill="#23232b" stroke="#f1642e" strokeOpacity=".7"/>
      <path d="M228 241h24M228 250h18M228 259h21" stroke="#e9e8ed" strokeWidth="2" strokeLinecap="round" opacity=".82"/>
      <circle cx="240" cy="250" r="202" fill="none" stroke="#f1642e" strokeOpacity=".42" strokeWidth="2"/>
    </svg>
    <span className="graph-tag graph-tag-top">{active === 'business' ? 'STORY' : 'REPOSITORY'}</span>
    <span className="graph-tag graph-tag-bottom">{active === 'review' ? 'HUMAN REVIEW' : 'RELATED SIGNALS'}</span>
  </div>
}

export function ContextShowcase() {
  const [activeId, setActiveId] = useState(CONTEXT_LAYERS[0].id)
  const active = CONTEXT_LAYERS.find(layer => layer.id === activeId) ?? CONTEXT_LAYERS[0]
  return <section className="context-section" id="why">
    <div className="context-wrap">
      <div className="context-heading"><div className="context-eyebrow">SHARED INTELLIGENCE</div><h2>Best-in-class context.</h2><p>Follow the story, code, tests, and review signals in one clear view.</p></div>
      <div className="context-showcase">
        <div className="context-tabs" role="group" aria-label="Explore context layers">{CONTEXT_LAYERS.map(layer => <button key={layer.id} type="button" className={`context-tab${active.id === layer.id ? ' selected' : ''}`} aria-pressed={active.id === layer.id} onClick={() => setActiveId(layer.id)}>{layer.label}<span aria-hidden="true">↗</span></button>)}</div>
        <ContextGraph active={active.id}/>
        <div className="context-details" aria-live="polite" key={active.id}>
          <div className="context-detail-copy"><div className="context-eyebrow">{active.signal}</div><h3>{active.heading}</h3><p>{active.description}</p>
            <ul>{active.items.map(item => <li key={item}><span aria-hidden="true">●</span>{item}</li>)}</ul>
          </div>
          <div className="context-evidence"><div className="evidence-code"><span>135</span> if (token is null) return Unauthenticated();<br/><span>136</span> var session = store.Find(token);<br/><span>137</span> if (session.Expired) return Reject();<br/><span>138</span> return Authenticated(session.UserId);</div>
            <div className="evidence-review"><span className="review-dot" aria-hidden="true"/><div><b>REVIEW AGENT · SAMPLE</b><p>“{active.items[0]}” is connected to the story and its review evidence.</p></div></div>
          </div>
        </div>
      </div>
    </div>
  </section>
}
