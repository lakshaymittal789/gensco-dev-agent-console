import React, { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { getPullRequest, getStories, type PullRequest } from './api/client'
import type { Story } from './data/mock'
import { Hero } from './components/Hero'
import { LiveRun } from './components/LiveRun'
import { Metrics } from './components/Metrics'
import { PullRequestView } from './components/PullRequestView'
import { StoryList } from './components/StoryList'
import { TopNav } from './components/TopNav'
import { ContextShowcase } from './components/ContextShowcase'
import './styles.css'

function App() {
  const [stories, setStories] = useState<Story[]>([])
  const [selectedId, setSelectedId] = useState('AB#2417')
  const [enabled, setEnabled] = useState(true)
  const [running, setRunning] = useState(false)
  const [pullRequest, setPullRequest] = useState<PullRequest | null>(null)
  const [runs, setRuns] = useState(14)
  const [startRequest, setStartRequest] = useState<{ storyId: string; title: string; nonce: number } | null>(null)
  const [resetSignal, setResetSignal] = useState(0)
  const selected = stories.find(story => story.id === selectedId) ?? stories[0]

  useEffect(() => { void getStories().then(items => { setStories(items); if (items.length) setSelectedId(items[0].id) }).catch(console.error) }, [])
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('is-visible')); return }
    document.documentElement.classList.add('motion-ready')
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })
    nodes.forEach(node => observer.observe(node))
    return () => { observer.disconnect(); document.documentElement.classList.remove('motion-ready') }
  }, [stories.length])
  const setRunState = useCallback((busy: boolean) => setRunning(busy), [])
  const beginStory = (story: Story) => {
    if (!enabled || running) return
    setSelectedId(story.id); setPullRequest(null); window.dispatchEvent(new CustomEvent('agent-reset'))
    setStartRequest({ storyId: story.id, title: story.title, nonce: Date.now() })
  }
  const resetRun = useCallback(() => { setPullRequest(null); setStartRequest(null) }, [])
  const toggleAgent = () => {
    const next = !enabled; setEnabled(next)
    if (!next && running) { window.dispatchEvent(new CustomEvent('agent-reset')); setResetSignal(value => value + 1); setStartRequest(null); setPullRequest(null) }
  }
  const completeRun = async (runId: string) => {
    setRuns(value => value + 1)
    try { setPullRequest(await getPullRequest(runId)) }
    catch (error) { console.error(error) }
  }

  return <>
    <TopNav enabled={enabled} onToggle={toggleAgent}/>
    <main id="top"><Hero/><ContextShowcase/>
      <StoryList stories={stories} selected={selectedId} busy={running} enabled={enabled} onStart={beginStory}/>
      <LiveRun enabled={enabled} startRequest={startRequest} onComplete={runId => void completeRun(runId)} onRunState={setRunState} onReset={resetRun} resetSignal={resetSignal}/>
      <PullRequestView key={pullRequest?.id ?? 'empty'} pullRequest={pullRequest}/>
      <Metrics runs={runs}/>
    </main>
    <footer className="light"><div className="wrap">Gensco Dev Agent Console. Proof of concept. Sample data. Built for demonstration.</div></footer>
    <span className="sr-only" aria-live="polite">{selected ? `Selected ${selected.id}` : ''}</span>
  </>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)
