import { useState } from 'react'
import { DIFF, MOCK_PULL_REQUEST } from '../data/mock'
import { submitReview, type ReviewDecision, type PullRequest } from '../api/client'

interface PullRequestViewProps { pullRequest: PullRequest | null }
export function PullRequestView({ pullRequest }: PullRequestViewProps) {
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const decide = async (decision: ReviewDecision) => {
    if (!pullRequest || busy || reviewed) return
    setBusy(true)
    try { const response = await submitReview(pullRequest.id, decision); setResult(response.message); setReviewed(true) }
    catch (error) { setResult(error instanceof Error ? error.message : 'Review could not be submitted.') }
    finally { setBusy(false) }
  }
  return <section className="light pad" id="pr"><div className="wrap rail"><div className="sec-head"><div><div className="tag">[ PULL REQUEST ]</div><h2 style={{ marginTop: 12 }}>Ready for a human.</h2><p>The pull request opens only after the build and tests pass. The agent can comment. It cannot approve or merge.</p></div></div>
    {!pullRequest ? <div id="prEmpty" className="panel empty">Send a story to the agent to open its pull request.<span className="mono">The review screen fills in when stage 6 finishes.</span></div> : <div id="prBody" className="pr-grid">
      <div className="panel"><div className="panel-h"><span>{MOCK_PULL_REQUEST.file}</span><span className="ok">+{MOCK_PULL_REQUEST.added} &nbsp; -{MOCK_PULL_REQUEST.removed}</span></div><div className="diff" id="diff">{DIFF.map((row, index) => row.type === 'comment' ? <div className="ln" key={index}><div className="cmt"><b>REVIEW AGENT</b>{row.text}</div></div> : <div className={`ln ${row.type === 'hunk' ? 'hunk' : 'add'}`} key={index}><span className="n">{row.type === 'hunk' ? '' : index}</span><span>{row.type === 'add' ? <DiffCode text={row.text}/> : row.text}</span></div>)}</div></div>
      <div><div className="panel"><div className="panel-b"><div className="pr-title">{pullRequest.title}</div><div className="badges"><span className="badge ai">ai-generated</span><span className="badge">{MOCK_PULL_REQUEST.branch}</span><span className="badge">target: {MOCK_PULL_REQUEST.target}</span><span className="badge">linked: {pullRequest.title.split(' ')[0]}</span></div></div></div>
        <div className="panel" style={{ marginTop: 16 }}><div className="panel-h"><span>Tests</span><span className="ok">pipeline green</span></div><div className="panel-b"><div className="tests"><div><b>{MOCK_PULL_REQUEST.tests.passed}</b>passed</div><div><b>{MOCK_PULL_REQUEST.tests.failed}</b>failed</div><div><b>{MOCK_PULL_REQUEST.tests.fixed}</b>fixed by agent on retry 1 of 3</div></div>
          <div className="table-scroll"><table><thead><tr><th>Acceptance criterion</th><th>Task</th><th>Test</th></tr></thead><tbody>{MOCK_PULL_REQUEST.criteria.map(row => <tr key={row.task}><td>{row.criterion}</td><td><code>{row.task}</code></td><td><code>{row.test}</code> <span className="ok">pass</span></td></tr>)}</tbody></table></div>
        </div></div>
        <div className="human">Human review required. The agent cannot approve or merge this pull request.<div className="row"><button className="btn mint sm" disabled={busy || reviewed} onClick={() => void decide('approve')}>Approve</button><button className="btn ghost sm" disabled={busy || reviewed} onClick={() => void decide('changes')}>Request changes</button><button className="btn ghost sm" disabled title="Only a human can merge">Merge (human only)</button></div><div className="human res" role="status" aria-live="polite" style={{ padding: 0, marginTop: 12, background: 'none' }}>{result}</div></div>
      </div>
    </div>}
  </div></section>
}

function DiffCode({ text }: { text: string }) {
  const parts = text.split(/(public sealed class|private readonly|public|return|if|var|string|is null|SessionTokenValidator|ITokenStore|TokenResult|DateTime|"[^"]*")/g)
  return <>{parts.map((part, index) => {
    if (/^(public sealed class|private readonly|public|return|if|var|string|is null)$/.test(part)) return <span className="kw" key={index}>{part}</span>
    if (/^(SessionTokenValidator|ITokenStore|TokenResult|DateTime)$/.test(part)) return <span className="ty" key={index}>{part}</span>
    if (/^"/.test(part)) return <span className="st" key={index}>{part}</span>
    return part
  })}</>
}
