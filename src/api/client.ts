import { STORIES, STAGES, MOCK_PULL_REQUEST, type Story } from '../data/mock'

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export interface RunEvent {
  type: 'stage-start' | 'stage-log' | 'stage-done' | 'complete'
  stage: number
  agent?: string
  message?: string
  tokens?: number
}
export interface PullRequest { id: string; title: string }
export type ReviewDecision = 'approve' | 'changes'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } })
  if (!response.ok) throw new Error(`API request failed (${response.status})`)
  return response.json() as Promise<T>
}

export async function getStories(): Promise<Story[]> {
  return baseUrl ? request<Story[]>('/stories') : STORIES
}

export async function startRun(storyId: string): Promise<{ id: string }> {
  if (baseUrl) return request<{ id: string }>('/runs', { method: 'POST', body: JSON.stringify({ storyId }) })
  return { id: storyId }
}

export function streamRunEvents(runId: string, onEvent: (event: RunEvent) => void): () => void {
  if (baseUrl) {
    const source = new EventSource(`${baseUrl}/runs/${encodeURIComponent(runId)}/events`)
    const handle = (event: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(event.data) as RunEvent
        onEvent(payload)
        if (payload.type === 'complete') source.close()
      } catch { /* Ignore malformed event payloads. */ }
    }
    source.onmessage = handle
    for (const name of ['stage-start', 'stage-log', 'stage-done', 'complete']) source.addEventListener(name, ((event: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(event.data) as RunEvent
        onEvent(payload)
        if (payload.type === 'complete') source.close()
      } catch { /* Ignore malformed event payloads. */ }
    }) as EventListener)
    return () => source.close()
  }

  let cancelled = false
  const timers: number[] = []
  const emitLater = (event: RunEvent, delay: number) => timers.push(window.setTimeout(() => { if (!cancelled) onEvent(event) }, delay))
  let elapsed = 700
  STAGES.forEach((stage, index) => {
    emitLater({ type: 'stage-start', stage: index, agent: stage.agent }, elapsed)
    stage.log.forEach((message, line) => emitLater({ type: 'stage-log', stage: index, message, tokens: 380 + Math.floor(Math.random() * 260) }, elapsed + 450 + line * 650))
    const duration = 450 + stage.log.length * 650 + 350
    emitLater({ type: 'stage-done', stage: index, agent: stage.agent }, elapsed + duration)
    elapsed += duration + 150
  })
  emitLater({ type: 'complete', stage: STAGES.length - 1 }, elapsed + 200)
  return () => { cancelled = true; timers.forEach(window.clearTimeout) }
}

export async function getPullRequest(runId: string): Promise<PullRequest> {
  if (baseUrl) return request<PullRequest>(`/runs/${encodeURIComponent(runId)}/pull-request`)
  const story = STORIES.find(item => item.id === runId) ?? STORIES[0]
  return { id: `mock-pr-${runId}`, title: `${story.id} ${story.title.replace(/^Fix: /, 'Fix ').slice(0, 60)}` }
}

export async function submitReview(prId: string, decision: ReviewDecision): Promise<{ message: string }> {
  if (baseUrl) return request<{ message: string }>(`/pull-requests/${encodeURIComponent(prId)}/reviews`, { method: 'POST', body: JSON.stringify({ decision }) })
  return { message: decision === 'approve' ? 'Approved by a human reviewer (demo). Merge stays with your team.' : 'Changes requested (demo). The agent would revise this branch and push a new commit.' }
}

export { MOCK_PULL_REQUEST }
