import React from 'react';
import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { diffLines } from 'diff';
import { BrainCircuit, Code2, Clock3, Layers3, LoaderCircle, Sparkles, Trash2 } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
const starter = `function findEvenNumbers($numbers) {
    return array_filter($numbers, function($n) {
        return $n % 2 === 0;
    });
}`;

function createDiffRows(original, optimized) {
  const changes = diffLines(original, optimized);
  const rows = [];

  let removed = [];
  let added = [];

  function getLines(value) {
    const lines = value.split('\n');

    if (lines[lines.length - 1] === '') {
      lines.pop();
    }

    return lines;
  }

  function flushChanges() {
    const count = Math.max(removed.length, added.length);

    for (let i = 0; i < count; i++) {
      rows.push({
        original: removed[i] ?? '',
        optimized: added[i] ?? '',
        originalType: removed[i] !== undefined ? 'removed' : 'empty',
        optimizedType: added[i] !== undefined ? 'added' : 'empty',
      });
    }

    removed = [];
    added = [];
  }

  changes.forEach(part => {
    const lines = getLines(part.value);

    if (part.added) {
      added.push(...lines);
    } else if (part.removed) {
      removed.push(...lines);
    } else {
      flushChanges();

      lines.forEach(line => {
        rows.push({
          original: line,
          optimized: line,
          originalType: 'unchanged',
          optimizedType: 'unchanged',
        });
      });
    }
  });

  flushChanges();

  return rows;
}

function DiffViewer({ original, optimized }) {
  const rows = createDiffRows(original, optimized);

  const hasChanges = rows.some(
    row =>
      row.originalType === 'removed' ||
      row.optimizedType === 'added'
  );

  if (!hasChanges) {
    return (
      <div className="diff-message">
        No differences found. The suggested code is identical
        to the original code.
      </div>
    );
  }

  return (
    <div className="diff-container">
      <div className="diff-legend">
        <span className="removed-label">− Removed</span>
        <span className="added-label">+ Added</span>
      </div>

      <div className="diff-columns">
        <div className="diff-column">
          <div className="diff-heading">Original code</div>

          <div className="diff-code">
            {rows.map((row, index) => (
              <div
                key={index}
                className={`diff-line ${row.originalType}`}
              >
                <span className="diff-line-number">
                  {index + 1}
                </span>
                <code>{row.original || ' '}</code>
              </div>
            ))}
          </div>
        </div>

        <div className="diff-column">
          <div className="diff-heading">AI-suggested code</div>

          <div className="diff-code">
            {rows.map((row, index) => (
              <div
                key={index}
                className={`diff-line ${row.optimizedType}`}
              >
                <span className="diff-line-number">
                  {index + 1}
                </span>
                <code>{row.optimized || ' '}</code>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function detectLikelyLanguage(code) {
  const patterns = [
    {
      language: 'python',
      regex: /^\s*(def\s+\w+\s*\(|class\s+\w+.*:|elif\b|import\s+\w+)|^\s*print\s*\(|^\s*None\b/m
    },
    {
      language: 'php',
      regex: /<\?php|\$\w+\s*=|->\w+|\becho\s+|\bfunction\s+\w+\s*\([^)]*\)\s*\{/m
    },
    {
      language: 'javascript',
      regex: /\b(const|let|var)\s+\w+\s*=|console\.log\s*\(|=>|===/m
    }
  ];

  const matches = patterns.filter(item => item.regex.test(code));

  return matches.length === 1 ? matches[0].language : null;
}

export default function App() {
  const [code, setCode] = useState(starter);
  const [language, setLanguage] = useState('php');
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/explanations`).then(r => r.ok ? r.json() : []).then(setItems).catch(() => {});
  }, []);

  async function explain() {
    if (!code.trim()) return;

    // Check for obvious language mismatches
    const detectedLanguage = detectLikelyLanguage(code);

    if (detectedLanguage && detectedLanguage !== language) {
      setError(
        `Language mismatch! You selected ${language}, but the code appears to be ${detectedLanguage}. Please select the correct language.`
      );
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API}/explanations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ code, language })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to explain this code.');
      }

      const item = {
        id: data.id,
        language,
        code,
        result: data,
        created_at: new Date().toISOString()
      };

      setItems(current => [item, ...current]);
      setActive(item);

    } catch (e) {
      setError(e.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const result = active?.result;
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><BrainCircuit size={21}/></span><div><b>AI-Powered Code</b><small>Understand code faster</small></div></div>
      <button className="new-btn" onClick={() => { setActive(null); setCode(''); setError(''); }}><span>＋</span> New explanation</button>
      <div className="side-label">RECENT EXPLANATIONS</div>
      <div className="history">{items.map(item => <button key={item.id} className={`history-item ${active?.id === item.id ? 'selected' : ''}`} onClick={() => {
        setActive(item);
        setCode(item.code);
        setLanguage(item.language);
        setError('');
      }}><Code2 size={15}/><span>{item.language.toUpperCase()} · {item.code.trim().split('\n')[0].slice(0, 28)}</span></button>)}</div>
      <div className="sidebar-foot"><span className="status-dot"/> AI engine ready</div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">DEVELOPER WORKSPACE</span><h1>AI Code Explainer</h1><p>Turn unfamiliar code into clear, actionable understanding.</p></div><div className="top-pill"><Sparkles size={14}/> AI powered</div></header>
      <section className="workspace">
        <div className="editor-panel panel">
          <div className="panel-head"><div><Code2 size={17}/><b>Source code</b></div><select value={language} onChange={e => setLanguage(e.target.value)}><option value="php">PHP</option><option value="javascript">JavaScript</option><option value="typescript">TypeScript</option><option value="python">Python</option><option value="java">Java</option><option value="go">Go</option><option value="sql">SQL</option><option value="html">HTML</option><option value="css">CSS</option><option value="plaintext">Other / Plain text</option></select></div>
          <Editor height="390px" language={language} value={code} onChange={v => setCode(v || '')} theme="vs-dark" options={{ minimap: { enabled: false }, fontSize: 14, padding: { top: 18 }, scrollBeyondLastLine: false, roundedSelection: true, automaticLayout: true }} />
          <div className="editor-actions"><span>{code.length.toLocaleString()} characters</span><button className="explain-btn" onClick={explain} disabled={loading || !code.trim()}>{loading ? <><LoaderCircle className="spin" size={16}/> Analyzing...</> : <><Sparkles size={16}/> Explain code</>}</button></div>
          {error && <div className="error">{error}</div>}
        </div>
        <div className="result-panel panel">
          <div className="panel-head"><div><Sparkles size={17}/><b>Explanation</b></div><span className="muted">AI generated</span></div>
          {!result ? <div className="empty"><div className="empty-icon"><Layers3 size={25}/></div><h3>Your explanation will appear here</h3><p>Paste a code snippet, choose its language, and click Explain code.</p><div className="empty-tip"><Sparkles size={14}/> Includes complexity estimates and improvement suggestions</div></div> : <div className="result-content">
            <div className="summary">{result.summary}</div>
            <h3>Key components</h3>
            {(result.key_components || []).map((part, i) => <div className="component" key={i}><div><b>{part.name || 'Code block'}</b><span>{part.type || 'Logic'}</span></div><p>{part.explanation}</p></div>)}
            <h3>Complexity analysis</h3><div className="complexity-grid"><div><Clock3 size={16}/><small>TIME</small><b>{result.time_complexity || 'Unknown'}</b></div><div><Layers3 size={16}/><small>SPACE</small><b>{result.space_complexity || 'Unknown'}</b></div></div>
            {!!result.potential_issues?.length && <><h3>Potential issues</h3><ul>{result.potential_issues.map((x,i)=><li key={i}>{x}</li>)}</ul></>}
            {result.optimized_code && (
              <>
                <h3>AI-suggested optimization</h3>

                <p className="muted">
                  Compare your original code with the AI-suggested version.
                </p>

                <DiffViewer
                  original={active.code}
                  optimized={result.optimized_code}
                />

                {result.optimization_notes && (
                  <p className="muted optimization-notes">
                    {result.optimization_notes}
                  </p>
                )}
              </>
            )}
            {!result.optimized_code && result.optimization_notes && <><h3>Optimization notes</h3><p>{result.optimization_notes}</p></>}
            <div className="disclaimer">AI-generated analysis can be incorrect. Review and test suggested changes before using them.</div>
          </div>}
        </div>
      </section>
      <footer>Built for developers <span>·</span> Your source code is sent to the configured AI provider for analysis.</footer>
    </main>
  </div>;
}
