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
]

export const STAGES: Stage[] = [
  { name: 'Story analysis', desc: 'Checks the story is complete and testable.', agent: 'planner', log: ['reading AB#2417 and 3 acceptance criteria', 'asked: token lifetime? signing method?', 'story accepted by developer'] },
  { name: 'Task planning', desc: 'Breaks the story into linked tasks.', agent: 'planner', log: ['created T-101 to T-106 under AB#2417', 'mapped each criterion to a test task'] },
  { name: 'Repo context', desc: '.NET version and conventions.', agent: 'coder', log: ['detected .NET 8, 4 projects', 'loaded conventions.md (naming, tests)'] },
  { name: 'Code generation', desc: 'Writes code on a feature branch from dev.', agent: 'coder', log: ['branch feature/AB-2417-session-tokens', '3 commits, each linked to its task'] },
  { name: 'Tests and validation', desc: 'Writes tests, runs the pipeline, fixes failures.', agent: 'tester', log: ['generated 10 xUnit tests', 'pipeline: 1 failure (expiry uses local time)', 'fix applied, retry 1 of 3: green'] },
  { name: 'Pull request', desc: 'Opens a PR with your template and a human reviewer.', agent: 'reviewer', log: ['PR opened to dev, label ai-generated', 'reviewers assigned. agent cannot merge'] },
]

export type DiffRow = { type: 'hunk' | 'add' | 'comment'; text: string }
export const DIFF: DiffRow[] = [
  { type: 'hunk', text: '@@ new file @@' },
  ...['using System;', 'using System.Security.Claims;', '', 'namespace Gensco.Auth;', '', 'public sealed class SessionTokenValidator', '{', '    private readonly ITokenStore _store;', '', '    public TokenResult Validate(string? token)', '    {', '        if (string.IsNullOrWhiteSpace(token))', '            return TokenResult.Unauthenticated("missing");'].map(text => ({ type: 'add' as const, text })),
  { type: 'comment', text: 'Matches criterion 1: a missing token is rejected before any lookup.' },
  ...['', '        var session = _store.Find(token);', '        if (session is null)', '            return TokenResult.Unauthenticated("invalid");', '', '        if (session.ExpiresAt <= DateTime.UtcNow)', '            return TokenResult.Unauthenticated("expired");'].map(text => ({ type: 'add' as const, text })),
  { type: 'comment', text: 'Fixed in retry 1: this compared against DateTime.Now and failed the expiry test. UtcNow matches how tokens are stored.' },
  ...['', '        return TokenResult.Authenticated(session.UserId);', '    }', '}'].map(text => ({ type: 'add' as const, text })),
]

export const BAR_VALUES = [3, 5, 4, 2, 3, 2, 4, 1, 2, 3, 1, 2]
export const INITIAL_METRICS = { runs: 14, cost: '$0.71', built: '86%', tests: '94%' }
export const CONTEXT_LAYERS = [
  { id: 'codegraph', label: 'Codegraph', heading: 'See how the change connects.', description: 'Trace a story through related code, tasks, and tests before opening a pull request.', signal: 'RELATED CODE', items: ['SessionTokenValidator', 'ITokenStore.Find()', 'TokenResult.Unauthenticated()'] },
  { id: 'adaptive', label: 'Adaptive systems', heading: 'Follow the repository’s patterns.', description: 'Bring the project conventions and run history into the work at the point they matter.', signal: 'REPO SIGNALS', items: ['.NET 8 conventions', 'Naming and test patterns', 'Retry history'] },
  { id: 'business', label: 'Business context', heading: 'Keep the original intent in view.', description: 'Carry the story and acceptance criteria alongside implementation and review.', signal: 'STORY CONTEXT', items: ['AB#2417 · Session tokens', '3 acceptance criteria', 'Tasks T-103 to T-105'] },
  { id: 'review', label: 'Review generation', heading: 'Make the reasoning reviewable.', description: 'Surface linked tests, code changes, and concise explanations for a human reviewer.', signal: 'REVIEW EVIDENCE', items: ['9 tests passed', '0 tests failed', 'Human approval required'] },
  { id: 'ensemble', label: 'Models & tools', heading: 'Use the right signal at each step.', description: 'The POC brings story, repository, test, and review signals together in one workflow.', signal: 'CONNECTED INPUTS', items: ['Story and task links', 'Repository conventions', 'Build and test results'] },
]
export const MOCK_PULL_REQUEST = {
  file: 'src/Auth/SessionTokenValidator.cs', added: 41, removed: 0,
  branch: 'feature/AB-2417-session-tokens', target: 'dev',
  tests: { passed: 9, failed: 0, fixed: 1 },
  criteria: [
    { criterion: 'Protected requests need a valid token', task: 'T-103', test: 'Missing_Token_Is_Rejected' },
    { criterion: 'Expired or invalid tokens are rejected', task: 'T-104', test: 'Expired_Token_Is_Rejected' },
    { criterion: 'Invalid token counts as unauthenticated', task: 'T-105', test: 'Invalid_Token_Is_Unauthenticated' },
  ],
}
