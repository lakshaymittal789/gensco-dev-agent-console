import type { Story } from '../data/mock'

interface StoryListProps { stories: Story[]; selected: string; busy: boolean; enabled: boolean; onStart: (story: Story) => void }
export function StoryList({ stories, selected, busy, enabled, onStart }: StoryListProps) {
  return <section className="dark pad" id="stories"><div className="wrap rail">
    <div className="sec-head"><div><div className="tag">[ STORIES ]</div><h2 style={{ marginTop: 12 }}>Pick a story. Hand it over.</h2><p>These stories sit in a sandbox Azure DevOps project. Choose one and the agent takes it from here.</p></div></div>
    <div className="stories">{stories.map((story, index) => <article className={`story${story.id === selected ? ' active' : ''}`} data-reveal key={story.id} style={{ ['--reveal-delay' as string]: `${index * 65}ms` }}>
      <div className="id"><span>{story.id}</span><span className="pill">{story.pts} pts</span></div><h3>{story.title}</h3><ul>{story.ac.map(criterion => <li key={criterion}>{criterion}</li>)}</ul>
      <button className="btn mint go" disabled={busy || !enabled} title={enabled ? '' : 'The agent is switched off'} onClick={() => onStart(story)}>Send to agent</button>
    </article>)}</div>
  </div></section>
}
