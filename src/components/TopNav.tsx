interface TopNavProps { enabled: boolean; onToggle: () => void }

export function TopNav({ enabled, onToggle }: TopNavProps) {
  return <>
    <div className="banner"><b>POC DEMO</b> &nbsp;</div>
    <header className="nav"><div className="nav-in">
      <a className="brand-lockup" href="#top" aria-label="Gensco Dev Agent Console home">
        <span className="brand-image-wrap"><img className="brand-image" src="/gensco-logo.png" alt="Gensco, distributor and manufacturer of HVAC products" /></span>
        <span className="brand-divider" aria-hidden="true" />
        <span className="brand-product">Dev Agent<br/><small>CONSOLE · POC</small></span>
      </a>
      <nav className="nav-links" aria-label="Sections"><a href="#why">Why</a><a href="#stories">Stories</a><a href="#run">Live run</a><a href="#pr">Pull request</a><a href="#metrics">Metrics</a></nav>
      <div className="kill"><span id="killLabel">Agent {enabled ? 'enabled' : 'disabled'}</span><button className="switch" id="kill" role="switch" aria-checked={enabled} aria-label={`Agent ${enabled ? 'enabled' : 'disabled'}`} onClick={onToggle} /></div>
    </div></header>
  </>
}
