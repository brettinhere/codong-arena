import { useState, useEffect } from 'react'
import './App.css'

const API = 'http://localhost:8080'

interface Task { id: string; name: string; difficulty: number; description: string; test_count: number }
interface Model { id: string; name: string; provider: string }
interface LangResult {
  lang: string; code: string; token_total: number; token_in: number; token_out: number
  gen_time_ms: number; lines: number; cost_usd: number; status: string
}

const LANGS = [
  { id: 'codong',     name: 'Codong',      rank: 'Challenger', desc: 'AI-Native Language', color: '#8B5CF6', accent: '#a78bfa' },
  { id: 'python',     name: 'Python',      rank: '#1',         desc: 'TIOBE 25.87%',       color: '#3B82F6', accent: '#60a5fa' },
  { id: 'javascript', name: 'JavaScript',  rank: '#2',         desc: '38.5% developers',   color: '#EAB308', accent: '#fbbf24' },
  { id: 'java',       name: 'Java',        rank: '#3',         desc: '50% enterprise AI',  color: '#F97316', accent: '#fb923c' },
  { id: 'go',         name: 'Go',          rank: '#5',         desc: 'Cloud & AI infra',   color: '#06B6D4', accent: '#22d3ee' },
]

type Page = 'arena' | 'rules'

export default function App() {
  const [page, setPage] = useState<Page>('arena')
  const [tasks, setTasks] = useState<Task[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [task, setTask] = useState('')
  const [model, setModel] = useState('')
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState<LangResult[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API}/api/tasks`).then(r => r.json()).then(d => {
      setTasks(d.tasks || []); if (d.tasks?.length) setTask(d.tasks[0].id)
    }).catch(() => setError('Cannot connect to Arena backend'))
    fetch(`${API}/api/models`).then(r => r.json()).then(d => {
      setModels(d.models || []); if (d.models?.length) setModel(d.models[0].id)
    }).catch(() => {})
  }, [])

  const run = async () => {
    setRunning(true); setResults([]); setExpanded(null); setError('')
    try {
      const r = await fetch(`${API}/api/run`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: task, model })
      })
      const d = await r.json()
      if (d.run_id) {
        const detail = await fetch(`${API}/api/run/${d.run_id}`)
        const run = await detail.json()
        setResults(run.details || [])
      } else { setError(d.error || 'Run failed') }
    } catch (e: any) { setError(e.message) }
    setRunning(false)
  }

  const best = (key: 'token_total' | 'gen_time_ms' | 'lines' | 'cost_usd') => {
    const valid = results.filter(r => (r[key] as number) > 0)
    if (!valid.length) return ''
    return valid.reduce((a, b) => ((b[key] as number) < (a[key] as number)) ? b : a).lang
  }

  const codong = results.find(r => r.lang === 'codong')
  const others = results.filter(r => r.lang !== 'codong' && r.token_out > 0)

  if (page === 'rules') return <RulesPage onBack={() => setPage('arena')} />

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="logo">CODONG ARENA</div>
          <span className="logo-sub">AI Code Generation Benchmark</span>
        </div>
        <nav className="header-nav">
          <button className="nav-btn active">Dashboard</button>
          <button className="nav-btn" onClick={() => setPage('rules')}>Methodology</button>
        </nav>
        <div className="header-right">
                  </div>
      </header>

      <div className="rank-bar">
        <span className="rank-label">2025-2026 Top AI Programming Languages</span>
        <div className="rank-items">
          {LANGS.map(l => (
            <span key={l.id} className={`rank-item ${l.id === 'codong' ? 'rank-challenger' : ''}`}>
              <span className="rank-dot" style={{ background: l.color }} />
              <span className="rank-name">{l.id === 'codong' ? 'VS Codong' : `${l.rank} ${l.name}`}</span>
              <span className="rank-desc">{l.desc}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="controls">
        <div className="control-group">
          <label>Task</label>
          <select value={task} onChange={e => setTask(e.target.value)}>
            {tasks.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="control-group">
          <label>LLM Model</label>
          <select value={model} onChange={e => setModel(e.target.value)}>
            {models.map(m => <option key={m.id} value={m.id}>{m.name} ({m.provider})</option>)}
          </select>
        </div>
        <button className="run-btn" onClick={run} disabled={running}>
          {running ? 'Generating...' : 'Run Benchmark'}
        </button>
      </div>
      {tasks.find(t => t.id === task) && <p className="task-desc">{tasks.find(t => t.id === task)!.description}</p>}
      {error && <p className="error-msg">{error}</p>}

      <div className="results-grid">
        {LANGS.map(lang => {
          const r = results.find(x => x.lang === lang.id)
          const isWinner = best('token_total') === lang.id && r
          return (
            <div key={lang.id} className={`result-card ${isWinner ? 'winner' : ''} ${lang.id === 'codong' ? 'codong-card' : ''}`}>
              {isWinner && <div className="winner-badge">BEST</div>}
              <div className="card-header">
                <div>
                  <div className="card-name" style={{ color: lang.accent }}>{lang.name}</div>
                  <div className="card-rank">{lang.id === 'codong' ? 'AI-Native Challenger' : `TOP ${lang.rank} · ${lang.desc}`}</div>
                </div>
                <div className="card-status">
                  {running && !r && <span className="status-generating" />}
                  {r && <span className="status-done" />}
                  {!running && !r && <span className="status-idle" />}
                </div>
              </div>
              <div className="card-metrics">
                <Metric label="Total Tokens" val={r?.token_total} best={best('token_total') === lang.id} />
                <Metric label="Gen Time" val={r?.gen_time_ms} suffix="ms" best={best('gen_time_ms') === lang.id} />
                <Metric label="Code Lines" val={r?.lines} best={best('lines') === lang.id} />
                <Metric label="Est. Cost" val={r?.cost_usd ? `$${r.cost_usd.toFixed(4)}` : undefined} best={best('cost_usd') === lang.id} />
                <div className="metric-divider" />
                <Metric label="Prompt In" val={r?.token_in} small />
                <Metric label="Output" val={r?.token_out} small />
              </div>
              {r?.code && (
                <div className="card-code-toggle">
                  <button onClick={() => setExpanded(expanded === lang.id ? null : lang.id)}>
                    {expanded === lang.id ? 'Hide Code' : 'View Generated Code'}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {expanded && (() => {
        const r = results.find(x => x.lang === expanded)
        const lang = LANGS.find(l => l.id === expanded)
        if (!r?.code || !lang) return null
        return (
          <div className="code-panel">
            <div className="code-header">
              <span style={{ color: lang.accent }}>{lang.name}</span>
              <span className="code-meta">{r.lines} lines / {r.token_out} tokens / {(r.gen_time_ms / 1000).toFixed(1)}s</span>
            </div>
            <pre className="code-body">{r.code}</pre>
          </div>
        )
      })()}

      {codong && others.length > 0 && codong.token_out > 0 && (
        <div className="summary-section">
          <h3 className="summary-title">Output Token Comparison</h3>
          <p className="summary-sub">AI-generated code volume — lower is more efficient</p>
          <div className="chart-bars">
            {[...results].filter(r => r.token_out > 0).sort((a, b) => a.token_out - b.token_out).map(r => {
              const lang = LANGS.find(l => l.id === r.lang)
              const maxT = Math.max(...results.map(x => x.token_out))
              const pct = maxT > 0 ? (r.token_out / maxT) * 100 : 0
              return (
                <div key={r.lang} className="chart-row">
                  <span className="chart-label" style={{ color: lang?.accent }}>{lang?.name}</span>
                  <div className="chart-track">
                    <div className="chart-fill" style={{ width: `${pct}%`, background: lang?.color }} />
                    <span className="chart-value">{r.token_out.toLocaleString()}</span>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="summary-stats">
            {(() => {
              const avgOut = others.reduce((s, r) => s + r.token_out, 0) / others.length
              const avgTime = others.reduce((s, r) => s + r.gen_time_ms, 0) / others.length
              const avgLines = others.reduce((s, r) => s + r.lines, 0) / others.length
              const ts = avgOut > 0 ? Math.round((1 - codong.token_out / avgOut) * 100) : 0
              const ti = avgTime > 0 ? Math.round((1 - codong.gen_time_ms / avgTime) * 100) : 0
              const ls = avgLines > 0 ? Math.round((1 - codong.lines / avgLines) * 100) : 0
              return (<>
                <StatCard value={ts > 0 ? `-${ts}%` : `+${Math.abs(ts)}%`} label="Output tokens vs average" positive={ts > 0} />
                <StatCard value={ti > 0 ? `-${ti}%` : `+${Math.abs(ti)}%`} label="Generation time vs average" positive={ti > 0} />
                <StatCard value={ls > 0 ? `-${ls}%` : `+${Math.abs(ls)}%`} label="Code lines vs average" positive={ls > 0} />
              </>)
            })()}
          </div>
        </div>
      )}

      <footer className="footer">
        <span>Codong Arena — Built with Codong, the world's first AI-native programming language</span>
        <span className="footer-links">
          <a href="https://github.com/brettinhere/Codong" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://codong.org" target="_blank" rel="noreferrer">codong.org</a>
        </span>
      </footer>
    </div>
  )
}

function Metric({ label, val, suffix, best, small }: { label: string; val?: number | string; suffix?: string; best?: boolean; small?: boolean }) {
  return (
    <div className={`metric ${small ? 'metric-sm' : ''}`}>
      <span className="metric-label">{label}</span>
      {val != null ? (
        <span className={`metric-value ${best ? 'metric-best' : ''}`}>
          {typeof val === 'number' ? val.toLocaleString() : val}
          {suffix && <span className="metric-suffix">{suffix}</span>}
        </span>
      ) : <span className="metric-empty">—</span>}
    </div>
  )
}

function StatCard({ value, label, positive }: { value: string; label: string; positive: boolean }) {
  return (
    <div className="stat-card">
      <div className={`stat-value ${positive ? 'stat-positive' : 'stat-negative'}`}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

function RulesPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="logo">CODONG ARENA</div>
          <span className="logo-sub">Methodology</span>
        </div>
        <nav className="header-nav">
          <button className="nav-btn" onClick={onBack}>Dashboard</button>
          <button className="nav-btn active">Methodology</button>
        </nav>
        <div className="header-right"></div>
      </header>
      <div className="rules-content">
        <h1>Competition Methodology</h1>
        <section><h2>What is Codong Arena?</h2><p>Codong Arena is the first public, reproducible benchmark that measures how programming language design affects LLM code generation efficiency. When AI writes code, which language lets it work with the least cognitive cost?</p><p>Every run produces real data from live API calls — token consumption, generation time, code volume, and estimated cost. No pre-computed results. No synthetic benchmarks.</p></section>
        <section><h2>Six Metrics</h2><table className="rules-table"><thead><tr><th>Metric</th><th>Definition</th><th>Why It Matters</th></tr></thead><tbody><tr><td>Total Tokens</td><td>Prompt + Completion tokens</td><td>AI cognitive cost per task</td></tr><tr><td>Generation Time</td><td>Seconds from request to complete code</td><td>AI thinking speed</td></tr><tr><td>Code Lines</td><td>Non-empty, non-comment lines</td><td>Expression efficiency</td></tr><tr><td>Pass Rate</td><td>Tests passed on first attempt</td><td>AI confidence level</td></tr><tr><td>Est. Cost</td><td>USD based on API pricing</td><td>Commercial value</td></tr><tr><td>Output Tokens</td><td>Completion tokens only</td><td>Pure language efficiency</td></tr></tbody></table></section>
        <section><h2>Fairness Guarantees</h2><ul><li><strong>Same LLM</strong> — All languages use the same model per run.</li><li><strong>Same moment</strong> — Requests sent sequentially within seconds.</li><li><strong>Same task</strong> — Identical functional requirements; only language instruction differs.</li><li><strong>Same infrastructure</strong> — All generation via the same API from the same server.</li><li><strong>Transparent prompts</strong> — The exact prompt for each language is visible in results.</li></ul></section>
        <section><h2>Prompt Structure</h2><p>Each language receives two components:</p><ol><li><strong>System Message</strong> — Language-specific context. For Codong, the full specification (SPEC_FOR_AI.md) is injected since LLMs have no training data. For established languages, a short instruction suffices.</li><li><strong>User Prompt</strong> — The task description, identical across all languages.</li></ol><p>Codong's system message uses Anthropic Prompt Caching — loaded once, reused across requests. Displayed "Prompt" tokens reflect only the task description, not the cached specification.</p></section>
        <section><h2>The Training Data Gap</h2><p>Codong is a new language with zero LLM training data. The AI must be taught syntax via a specification document. Python, JavaScript, Java, and Go have billions of training examples — the AI already knows them intimately.</p><p>This is Codong's structural disadvantage today. As training data grows to include Codong, this gap will close. The "Output Tokens" metric isolates pure language efficiency, independent of training data availability.</p></section>
        <section><h2>Languages Compared</h2><table className="rules-table"><thead><tr><th>Language</th><th>Rank</th><th>Source</th><th>Category</th></tr></thead><tbody><tr><td>Python</td><td>#1</td><td>TIOBE 2025</td><td>AI/ML, General Purpose</td></tr><tr><td>JavaScript</td><td>#2</td><td>Stack Overflow 2025</td><td>Web, Full-stack</td></tr><tr><td>Java</td><td>#3</td><td>TIOBE 2025</td><td>Enterprise, Android</td></tr><tr><td>Go</td><td>#5</td><td>IEEE Spectrum 2025</td><td>Cloud, Infrastructure</td></tr><tr><td>Codong</td><td>New</td><td>codong.org</td><td>AI-Native</td></tr></tbody></table></section>
        <section><h2>Data Sources</h2><ul><li>IEEE Spectrum — Top Programming Languages 2025</li><li>Stack Overflow — Developer Survey 2025</li><li>GitHub Octoverse — 2024 Report</li><li>TIOBE Index — June 2025</li></ul></section>
        <section><h2>Open Source</h2><p>The Arena backend is built entirely with Codong. Source code is available at <a href="https://github.com/brettinhere/Codong" target="_blank" rel="noreferrer">github.com/brettinhere/Codong</a>.</p></section>
      </div>
      <footer className="footer">
        <span>Codong Arena — Built with Codong</span>
        <span className="footer-links"><a href="https://github.com/brettinhere/Codong" target="_blank" rel="noreferrer">GitHub</a><a href="https://codong.org" target="_blank" rel="noreferrer">codong.org</a></span>
      </footer>
    </div>
  )
}
