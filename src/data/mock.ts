export interface Story {
  id: string
  title: string
  pts: number
  ac: string[]
}

export interface Stage {
  name: string
  desc: string
  agent: 'planner' | 'coder' | 'tester' | 'reviewer'
  log: string[]
}

export const STORIES: Story[] = [
  { id: 'AB#2417', title: 'Generate and validate active session tokens for authenticated users', pts: 5, ac: ['Protected requests require a valid session token', 'Missing, expired or invalid tokens are rejected', 'Invalid tokens are treated as unauthenticated'] },
  { id: 'AB#2398', title: "Look up a user's group membership in Active Directory", pts: 3, ac: ['Return the groups for a given username', 'Unknown users return a clear message', 'Read-only access to the test directory'] },
  { id: 'AB#2421', title: 'Fix: report export fails when the date range is empty', pts: 2, ac: ['Empty range returns an empty file, not an error', 'A message tells the user nothing matched', 'A test covers the empty case'] },
  { id: 'AB#2440', title: 'Build a login page for the sandbox site', pts: 3, ac: ['A login page with email and password fields and a submit button', 'Submitting with an empty field shows an inline error without a page reload', 'Submitting a valid-looking email and non-empty password shows a success message'] },
]

const STAGES_SESSION_TOKENS: Stage[] = [
  { name: 'Story analysis', desc: 'Checks the story is complete and testable.', agent: 'planner', log: ['reading AB#2417 and 3 acceptance criteria', 'asked: token lifetime? signing method?', 'story accepted by developer'] },
  { name: 'Task planning', desc: 'Breaks the story into linked tasks.', agent: 'planner', log: ['created T-101 to T-106 under AB#2417', 'mapped each criterion to a test task'] },
  { name: 'Repo context', desc: '.NET version and conventions.', agent: 'coder', log: ['detected .NET 8, 4 projects', 'loaded conventions.md (naming, tests)'] },
  { name: 'Code generation', desc: 'Writes code on a feature branch from dev.', agent: 'coder', log: ['branch feature/AB-2417-session-tokens', '3 commits, each linked to its task'] },
  { name: 'Tests and validation', desc: 'Writes tests, runs the pipeline, fixes failures.', agent: 'tester', log: ['generated 10 xUnit tests', 'pipeline: 1 failure (expiry uses local time)', 'fix applied, retry 1 of 3: green'] },
  { name: 'Pull request', desc: 'Opens a PR with your template and a human reviewer.', agent: 'reviewer', log: ['PR opened to dev, label ai-generated', 'reviewers assigned. agent cannot merge'] },
]

const STAGES_LOGIN_PAGE: Stage[] = [
  { name: 'Story analysis', desc: 'Checks the story is complete and testable.', agent: 'planner', log: ['reading AB#2440 and 3 acceptance criteria', 'asked: validate email format, or just required fields?', 'story accepted by developer'] },
  { name: 'Task planning', desc: 'Breaks the story into linked tasks.', agent: 'planner', log: ['created T-201 to T-204 under AB#2440', 'mapped each criterion to a test task'] },
  { name: 'Repo context', desc: 'Vite + React conventions.', agent: 'coder', log: ['detected Vite 6 + React 18, sandbox-site routes', 'loaded conventions.md (naming, tests)'] },
  { name: 'Code generation', desc: 'Writes code on a feature branch from dev.', agent: 'coder', log: ['branch feature/AB-2440-login-page', '2 commits, each linked to its task'] },
  { name: 'Tests and validation', desc: 'Writes tests, runs the pipeline, fixes failures.', agent: 'tester', log: ['generated 5 React Testing Library tests', 'pipeline: 1 failure (empty-field check triggered a native page reload)', 'fix applied, retry 1 of 3: green'] },
  { name: 'Pull request', desc: 'Opens a PR with your template and a human reviewer.', agent: 'reviewer', log: ['PR opened to main, label ai-generated', 'reviewers assigned. agent cannot merge'] },
]

export const STAGES_BY_STORY: Record<string, Stage[]> = { 'AB#2417': STAGES_SESSION_TOKENS, 'AB#2440': STAGES_LOGIN_PAGE }
export const STAGES: Stage[] = STAGES_SESSION_TOKENS

export type DiffRow = { type: 'hunk' | 'add' | 'comment'; text: string }
const DIFF_SESSION_TOKENS: DiffRow[] = [
  { type: 'hunk', text: '@@ new file @@' },
  ...['using System;', 'using System.Security.Claims;', '', 'namespace Gensco.Auth;', '', 'public sealed class SessionTokenValidator', '{', '    private readonly ITokenStore _store;', '', '    public TokenResult Validate(string? token)', '    {', '        if (string.IsNullOrWhiteSpace(token))', '            return TokenResult.Unauthenticated("missing");'].map(text => ({ type: 'add' as const, text })),
  { type: 'comment', text: 'Matches criterion 1: a missing token is rejected before any lookup.' },
  ...['', '        var session = _store.Find(token);', '        if (session is null)', '            return TokenResult.Unauthenticated("invalid");', '', '        if (session.ExpiresAt <= DateTime.UtcNow)', '            return TokenResult.Unauthenticated("expired");'].map(text => ({ type: 'add' as const, text })),
  { type: 'comment', text: 'Fixed in retry 1: this compared against DateTime.Now and failed the expiry test. UtcNow matches how tokens are stored.' },
  ...['', '        return TokenResult.Authenticated(session.UserId);', '    }', '}'].map(text => ({ type: 'add' as const, text })),
]

const DIFF_LOGIN_PAGE: DiffRow[] = [
  { type: 'hunk', text: '@@ new file @@' },
  ...["import { useState, type FormEvent } from 'react'", '', 'const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/', '', 'export function LoginPage() {', "  const [email, setEmail] = useState('')", "  const [password, setPassword] = useState('')", "  const [error, setError] = useState('')", '  const [success, setSuccess] = useState(false)', '', '  const handleSubmit = (event: FormEvent) => {', '    event.preventDefault()'].map(text => ({ type: 'add' as const, text })),
  { type: 'comment', text: 'Matches criterion 2: preventDefault plus noValidate below keep the inline error from reloading the page.' },
  ...['    setSuccess(false)', '    if (!email.trim() || !password.trim()) {', "      setError('Enter both an email and a password.')", '      return', '    }'].map(text => ({ type: 'add' as const, text })),
  { type: 'comment', text: 'Fixed in retry 1: this check first ran only inside the native form validator, which reloaded the page before the inline error could render.' },
  ...['    if (!EMAIL_PATTERN.test(email)) {', "      setError('Enter a valid-looking email address.')", '      return', '    }', "    setError('')", '    setSuccess(true)', '  }'].map(text => ({ type: 'add' as const, text })),
  { type: 'comment', text: 'Matches criterion 3: a valid-looking email and non-empty password reach this line and show the success message.' },
  ...['', '  return (', '    <form className="login-page" onSubmit={handleSubmit} noValidate>', '      <label htmlFor="email">Email</label>', '      <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />', '      <label htmlFor="password">Password</label>', '      <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />', '      {error && <p className="error" role="alert">{error}</p>}', '      {success && <p className="success" role="status">Signed in.</p>}', '      <button type="submit">Sign in</button>', '    </form>', '  )', '}'].map(text => ({ type: 'add' as const, text })),
]

export const DIFF_BY_STORY: Record<string, DiffRow[]> = { 'AB#2417': DIFF_SESSION_TOKENS, 'AB#2440': DIFF_LOGIN_PAGE }
export const DIFF: DiffRow[] = DIFF_SESSION_TOKENS

export const BAR_VALUES = [3, 5, 4, 2, 3, 2, 4, 1, 2, 3, 1, 2]
export const INITIAL_METRICS = { runs: 14, cost: '$0.71', built: '86%', tests: '94%' }
export const CONTEXT_LAYERS = [
  { id: 'codegraph', label: 'Codegraph', heading: 'See how the change connects.', description: 'Trace a story through related code, tasks, and tests before opening a pull request.', signal: 'RELATED CODE', items: ['SessionTokenValidator', 'ITokenStore.Find()', 'TokenResult.Unauthenticated()'] },
  { id: 'adaptive', label: 'Adaptive systems', heading: 'Follow the repository’s patterns.', description: 'Bring the project conventions and run history into the work at the point they matter.', signal: 'REPO SIGNALS', items: ['.NET 8 conventions', 'Naming and test patterns', 'Retry history'] },
  { id: 'business', label: 'Business context', heading: 'Keep the original intent in view.', description: 'Carry the story and acceptance criteria alongside implementation and review.', signal: 'STORY CONTEXT', items: ['AB#2417 · Session tokens', '3 acceptance criteria', 'Tasks T-103 to T-105'] },
  { id: 'review', label: 'Review generation', heading: 'Make the reasoning reviewable.', description: 'Surface linked tests, code changes, and concise explanations for a human reviewer.', signal: 'REVIEW EVIDENCE', items: ['9 tests passed', '0 tests failed', 'Human approval required'] },
  { id: 'ensemble', label: 'Models & tools', heading: 'Use the right signal at each step.', description: 'The POC brings story, repository, test, and review signals together in one workflow.', signal: 'CONNECTED INPUTS', items: ['Story and task links', 'Repository conventions', 'Build and test results'] },
]
export type MockPullRequest = {
  file: string; added: number; removed: number
  branch: string; target: string
  tests: { passed: number; failed: number; fixed: number }
  criteria: { criterion: string; task: string; test: string }[]
}
const PULL_REQUEST_SESSION_TOKENS: MockPullRequest = {
  file: 'src/Auth/SessionTokenValidator.cs', added: 41, removed: 0,
  branch: 'feature/AB-2417-session-tokens', target: 'dev',
  tests: { passed: 9, failed: 0, fixed: 1 },
  criteria: [
    { criterion: 'Protected requests need a valid token', task: 'T-103', test: 'Missing_Token_Is_Rejected' },
    { criterion: 'Expired or invalid tokens are rejected', task: 'T-104', test: 'Expired_Token_Is_Rejected' },
    { criterion: 'Invalid token counts as unauthenticated', task: 'T-105', test: 'Invalid_Token_Is_Unauthenticated' },
  ],
}
const PULL_REQUEST_LOGIN_PAGE: MockPullRequest = {
  file: 'src/sandbox/LoginPage.tsx', added: 34, removed: 0,
  branch: 'feature/AB-2440-login-page', target: 'main',
  tests: { passed: 5, failed: 0, fixed: 1 },
  criteria: [
    { criterion: 'Login page has email, password, and a submit button', task: 'T-201', test: 'Renders_Email_Password_And_Submit' },
    { criterion: 'Empty field shows an inline error without a reload', task: 'T-202', test: 'Empty_Field_Shows_Inline_Error' },
    { criterion: 'Valid-looking email and password shows success', task: 'T-203', test: 'Valid_Credentials_Shows_Success' },
  ],
}
export const PULL_REQUEST_BY_STORY: Record<string, MockPullRequest> = { 'AB#2417': PULL_REQUEST_SESSION_TOKENS, 'AB#2440': PULL_REQUEST_LOGIN_PAGE }
export const MOCK_PULL_REQUEST: MockPullRequest = PULL_REQUEST_SESSION_TOKENS
