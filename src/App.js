import React, { useState } from 'react';
import { FILES, getScanResult } from './data';

var BLUE   = '#003087';
var LBLUE  = '#0067B1';
var RED    = '#E4002B';
var GREEN  = '#00875A';
var AMBER  = '#FF8B00';
var PURPLE = '#6554C0';
var TEAL   = '#00A896';
var WHITE  = '#FFFFFF';
var G100   = '#F0F2F5';
var G200   = '#E2E6EC';
var G400   = '#9AAABF';
var G600   = '#5A6A82';
var G800   = '#2C3A4F';

var RISK_COLOR = { CRITICAL: RED, HIGH: AMBER, MEDIUM: TEAL, LOW: GREEN };
var MODULE_THEME = {
  PolicyCenter:  { bg: '#EBF2FF', border: LBLUE,  text: LBLUE  },
  BillingCenter: { bg: '#F0EBFF', border: PURPLE, text: PURPLE },
  ClaimCenter:   { bg: '#E6F7F7', border: TEAL,   text: TEAL   },
};
var SEV_THEME = {
  CRITICAL: { bg: '#FFF0EB', border: '#FF6B35', text: '#CC4400' },
  HIGH:     { bg: '#FFF8EC', border: AMBER,     text: '#CC6600' },
  MEDIUM:   { bg: '#E6F7F7', border: TEAL,      text: '#007A6E' },
  LOW:      { bg: '#E3FCEF', border: GREEN,     text: GREEN     },
};
var PHASES = [
  'Parsing Gosu AST and structure...',
  'Running static analysis patterns...',
  'AI risk scoring and prioritisation...',
  'Generating JIRA-ready remediation plan...',
];

function NTTLogo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
        <span style={{ fontFamily: 'Arial Black,Arial', fontWeight: 900, fontSize: 20, color: BLUE }}>NTT</span>
        <span style={{ fontFamily: 'Arial,sans-serif', fontWeight: 700, fontSize: 16, color: BLUE }}>DATA</span>
      </div>
      <div style={{ height: 2, background: RED, marginTop: 2, borderRadius: 1 }}/>
    </div>
  );
}

function FileCard(props) {
  var f        = props.file;
  var cached   = props.cached;
  var isActive = props.isActive;
  var loading  = props.loading;
  var onScan   = props.onScan;
  var mt       = MODULE_THEME[f.module] || {};
  var rc       = cached ? RISK_COLOR[cached.riskLevel] : null;
  return (
    <div onClick={function() { onScan(f); }}
      style={{ background: isActive ? '#EBF2FF' : WHITE, border: '1.5px solid ' + (isActive ? BLUE : G200), borderRadius: 10, padding: '11px 12px', marginBottom: 8, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading && !isActive ? 0.5 : 1, boxShadow: isActive ? '0 2px 8px rgba(0,48,135,0.1)' : '0 1px 3px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 9, color: G400, fontFamily: 'monospace' }}>{f.id}</span>
        {rc && <span style={{ fontSize: 9, fontWeight: 700, color: rc, border: '1px solid ' + rc, borderRadius: 3, padding: '0 5px' }}>{cached.riskLevel}</span>}
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, color: G800, marginBottom: 5, fontFamily: 'monospace' }}>{f.file}</div>
      <div style={{ display: 'flex', gap: 5 }}>
        <span style={{ fontSize: 9, color: mt.text, background: mt.bg, border: '1px solid ' + mt.border, borderRadius: 3, padding: '0 6px' }}>{f.module}</span>
        <span style={{ fontSize: 9, color: G400 }}>{f.category}</span>
      </div>
      {cached && (
        <div style={{ marginTop: 6, display: 'flex', gap: 10, borderTop: '1px solid ' + G200, paddingTop: 5 }}>
          <span style={{ fontSize: 9, color: AMBER }}>{cached.findings.length} issues</span>
          <span style={{ fontSize: 9, color: G400 }}>{cached.debtHours}h debt</span>
          <span style={{ fontSize: 9, color: GREEN }}>{cached.jiraTickets.length} tickets</span>
        </div>
      )}
    </div>
  );
}

function LoadingPanel(props) {
  var phase = props.phase;
  return (
    <div style={{ background: WHITE, borderRadius: 12, padding: '22px 20px', border: '1px solid ' + G200, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <div style={{ fontSize: 13, color: BLUE, fontWeight: 700, marginBottom: 18 }}>Scanning...</div>
      {PHASES.map(function(label, i) {
        var done = i < phase;
        var act  = i === phase;
        var pct  = [25, 55, 80, 100][i];
        return (
          <div key={i} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: act ? BLUE : done ? GREEN : G400, fontWeight: act ? 700 : 400 }}>
                {done ? 'v ' : act ? '> ' : '○ '}{label}
              </span>
              <span style={{ fontSize: 10, color: G400 }}>{done || act ? pct : 0}%</span>
            </div>
            <div style={{ height: 4, background: G200, borderRadius: 4 }}>
              <div style={{ height: '100%', width: (done || act) ? pct + '%' : '0%', background: done ? GREEN : act ? BLUE : 'transparent', borderRadius: 4, transition: 'width 0.5s' }}/>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FindingCard(props) {
  var f       = props.finding;
  var expanded = props.expanded;
  var onToggle = props.onToggle;
  var st = SEV_THEME[f.severity] || SEV_THEME.LOW;
  var ec = f.effort === 'S' ? GREEN : f.effort === 'M' ? AMBER : RED;
  return (
    <div onClick={onToggle} style={{ background: WHITE, borderRadius: 10, padding: '13px 15px', borderLeft: '4px solid ' + st.border, cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 10, color: G400, fontFamily: 'monospace' }}>{f.id}</span>
          <span style={{ fontSize: 9, fontWeight: 700, color: st.text, background: st.bg, border: '1px solid ' + st.border, borderRadius: 3, padding: '0 6px' }}>{f.severity}</span>
          <span style={{ fontSize: 9, color: G600, border: '1px solid ' + G200, borderRadius: 3, padding: '0 5px' }}>{f.category}</span>
          {f.gwSpecific && <span style={{ fontSize: 9, color: TEAL, border: '1px solid ' + TEAL, borderRadius: 3, padding: '0 5px' }}>GW</span>}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 9, fontWeight: 700, color: ec }}>Effort: {f.effort}</span>
          <span style={{ fontSize: 11, color: G400 }}>{expanded ? '^' : 'v'}</span>
        </div>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: G800, marginTop: 6 }}>{f.title}</div>
      {expanded && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 11, color: G600, lineHeight: 1.7, marginBottom: 8 }}>{f.description}</div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <div><span style={{ fontSize: 9, color: G400 }}>LOCATION: </span><span style={{ fontSize: 9, color: RED, fontFamily: 'monospace' }}>{f.location}</span></div>
            <div><span style={{ fontSize: 9, color: G400 }}>IMPACT: </span><span style={{ fontSize: 9, color: G800 }}>{f.impact}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  var [selFile,    setSelFile]    = useState(null);
  var [result,     setResult]     = useState(null);
  var [loading,    setLoading]    = useState(false);
  var [phase,      setPhase]      = useState(0);
  var [tab,        setTab]        = useState('findings');
  var [doneMap,    setDoneMap]    = useState({});
  var [expanded,   setExpanded]   = useState(null);

  var totalDebt  = Object.values(doneMap).reduce(function(s, r) { return s + r.debtHours; }, 0);
  var totalIssues= Object.values(doneMap).reduce(function(s, r) { return s + r.findings.length; }, 0);
  var critCount  = Object.values(doneMap).filter(function(r) { return r.riskLevel === 'CRITICAL'; }).length;
  var scanned    = Object.keys(doneMap).length;

  function runScan(f) {
    if (loading) return;
    setSelFile(f);
    setResult(null);
    setLoading(true);
    setTab('findings');
    setExpanded(null);
    setPhase(0);

    var p = 0;
    function tick() {
      p++;
      setPhase(p);
      if (p < PHASES.length - 1) { setTimeout(tick, 700); }
    }
    setTimeout(tick, 700);

    getScanResult(f.id).then(function(data) {
      setResult(data);
      setDoneMap(function(prev) {
        var n = Object.assign({}, prev);
        n[f.id] = data;
        return n;
      });
      setLoading(false);
    });
  }

  function toggleExpand(i) {
    setExpanded(expanded === i ? null : i);
  }

  return (
    <div style={{ fontFamily: "'Segoe UI',Arial,sans-serif", background: G100, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      <header style={{ background: WHITE, borderBottom: '3px solid ' + BLUE, padding: '10px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 6px rgba(0,0,0,0.07)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <NTTLogo/>
          <div style={{ width: 1, height: 30, background: G200 }}/>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: BLUE }}>Tech Debt Radar</div>
            <div style={{ fontSize: 10, color: G600 }}>AI-Powered Guidewire Gosu Code Intelligence</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 22 }}>
          {[
            { v: scanned,    l: 'Scanned',  c: BLUE  },
            { v: totalIssues,l: 'Issues',   c: AMBER },
            { v: totalDebt + 'h', l: 'Debt',c: RED   },
            { v: critCount,  l: 'Critical', c: RED   },
          ].map(function(s) {
            return (
              <div key={s.l} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.c, lineHeight: 1 }}>{s.v}</div>
                <div style={{ fontSize: 9, color: G400, textTransform: 'uppercase', letterSpacing: 1 }}>{s.l}</div>
              </div>
            );
          })}
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        <aside style={{ width: 270, background: WHITE, borderRight: '1px solid ' + G200, overflowY: 'auto', padding: '14px 12px', flexShrink: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: G400, letterSpacing: 2, marginBottom: 12 }}>GW CODEBASE -- SELECT FILE</div>
          {FILES.map(function(f) {
            return (
              <FileCard key={f.id} file={f} cached={doneMap[f.id]} isActive={selFile && selFile.id === f.id} loading={loading} onScan={runScan}/>
            );
          })}
          <div style={{ marginTop: 8, padding: '11px 12px', background: G100, borderRadius: 10, border: '1px solid ' + G200 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: G600, marginBottom: 7 }}>SPRINT DEBT BUDGET (20h)</div>
            <div style={{ height: 6, background: G200, borderRadius: 4, marginBottom: 5 }}>
              <div style={{ height: '100%', width: Math.min((totalDebt / 20) * 100, 100) + '%', background: totalDebt > 16 ? RED : BLUE, borderRadius: 4, transition: 'width 0.5s' }}/>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
              <span style={{ color: BLUE, fontWeight: 700 }}>{totalDebt}h used</span>
              <span style={{ color: G400 }}>{Math.max(0, 20 - totalDebt)}h free</span>
            </div>
          </div>
        </aside>

        <main style={{ flex: 1, overflowY: 'auto', padding: '18px 22px' }}>

          {!selFile && !loading && (
            <div style={{ textAlign: 'center', paddingTop: 80, opacity: 0.4 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>&#128202;</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: G800 }}>Select a Gosu file to scan</div>
              <div style={{ fontSize: 12, color: G600, marginTop: 6, lineHeight: 1.7, maxWidth: 360, margin: '6px auto 0' }}>
                The Tech Debt Radar analyses your Guidewire Gosu code for anti-patterns, security issues, and GW Cloud upgrade risks -- then generates JIRA-ready remediation tickets.
              </div>
            </div>
          )}

          {loading && selFile && (
            <div style={{ maxWidth: 680 }}>
              <div style={{ background: WHITE, border: '1px solid ' + G200, borderRadius: 10, padding: '12px 15px', marginBottom: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: G800, fontFamily: 'monospace' }}>{selFile.file}</div>
              </div>
              <LoadingPanel phase={phase}/>
            </div>
          )}

          {!loading && result && selFile && (
            <div style={{ maxWidth: 820 }}>
              {/* File header */}
              <div style={{ background: WHITE, border: '1px solid ' + G200, borderRadius: 10, padding: '12px 15px', marginBottom: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: G800, fontFamily: 'monospace' }}>{selFile.file}</div>
                <div style={{ fontSize: 11, color: G600, marginTop: 3 }}>{selFile.module} -- {selFile.category}</div>
              </div>

              {/* Summary */}
              {(function() {
                var rc = RISK_COLOR[result.riskLevel] || G400;
                return (
                  <div style={{ marginBottom: 16, padding: '14px 17px', background: WHITE, border: '2px solid ' + rc, borderRadius: 11, display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                    <div style={{ textAlign: 'center', minWidth: 60 }}>
                      <div style={{ fontSize: 36, fontWeight: 800, color: rc, lineHeight: 1 }}>{result.riskScore}</div>
                      <div style={{ fontSize: 9, color: G400, marginTop: 2 }}>RISK SCORE</div>
                    </div>
                    <div style={{ width: 1, height: 46, background: G200 }}/>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 7, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 10, fontWeight: 700, color: rc, border: '1px solid ' + rc, borderRadius: 4, padding: '2px 8px' }}>{result.riskLevel}</span>
                        <span style={{ fontSize: 10, color: G800, border: '1px solid ' + G200, borderRadius: 4, padding: '2px 7px' }}><b>{result.findings.length}</b> Issues</span>
                        <span style={{ fontSize: 10, color: G800, border: '1px solid ' + G200, borderRadius: 4, padding: '2px 7px' }}><b>{result.debtHours}h</b> Debt</span>
                        <span style={{ fontSize: 10, color: G800, border: '1px solid ' + G200, borderRadius: 4, padding: '2px 7px' }}><b>{result.jiraTickets.length}</b> Tickets</span>
                      </div>
                      <div style={{ fontSize: 12, color: G600, lineHeight: 1.5 }}>{result.headline}</div>
                    </div>
                  </div>
                );
              })()}

              {/* Tabs */}
              <div style={{ display: 'flex', marginBottom: 14, borderBottom: '2px solid ' + G200 }}>
                {[
                  { k: 'findings',    l: 'Findings (' + result.findings.length + ')'         },
                  { k: 'remediation', l: 'Remediation Plan'                                   },
                  { k: 'jira',        l: 'JIRA Tickets (' + result.jiraTickets.length + ')'  },
                  { k: 'metrics',     l: 'Code Metrics'                                       },
                ].map(function(t) {
                  var a = tab === t.k;
                  return (
                    <button key={t.k} onClick={function() { setTab(t.k); }}
                      style={{ background: 'transparent', border: 'none', borderBottom: '3px solid ' + (a ? BLUE : 'transparent'), color: a ? BLUE : G600, padding: '7px 14px', fontSize: 12, fontWeight: a ? 700 : 400, cursor: 'pointer', marginBottom: -2 }}>
                      {t.l}
                    </button>
                  );
                })}
              </div>

              {tab === 'findings' && result.findings.map(function(f, i) {
                return <FindingCard key={i} finding={f} expanded={expanded === i} onToggle={function() { toggleExpand(i); }}/>;
              })}

              {tab === 'remediation' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {result.remediationPlan.map(function(r, i) {
                    var cc = r.category === 'Quick Win' ? GREEN : r.category === 'Sprint Task' ? AMBER : G400;
                    return (
                      <div key={i} style={{ background: WHITE, borderRadius: 10, padding: '13px 15px', border: '1px solid ' + G200, display: 'flex', gap: 13, alignItems: 'flex-start' }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: WHITE, flexShrink: 0 }}>{r.priority}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', gap: 8, marginBottom: 5 }}>
                            <span style={{ fontSize: 9, fontWeight: 700, color: cc, border: '1px solid ' + cc, borderRadius: 3, padding: '0 6px' }}>{r.category}</span>
                            <span style={{ fontSize: 9, color: G400 }}>{r.effort}</span>
                          </div>
                          <div style={{ fontSize: 12, color: G800 }}>{r.action}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'jira' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11, color: G600, marginBottom: 4 }}>Auto-generated -- push to JIRA via REST API in production:</div>
                  {result.jiraTickets.map(function(t, i) {
                    var pc = { Critical: RED, High: AMBER, Medium: TEAL, Low: GREEN }[t.priority] || G400;
                    var tc = t.type === 'Bug' ? RED : BLUE;
                    return (
                      <div key={i} style={{ background: WHITE, borderRadius: 10, padding: '13px 15px', border: '1px solid ' + G200 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                          <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: LBLUE, fontFamily: 'monospace' }}>{t.key}</span>
                            <span style={{ fontSize: 9, color: tc, border: '1px solid ' + tc, borderRadius: 3, padding: '0 5px' }}>{t.type}</span>
                            <span style={{ fontSize: 9, color: pc, border: '1px solid ' + pc, borderRadius: 3, padding: '0 5px' }}>{t.priority}</span>
                          </div>
                          <span style={{ fontSize: 10, color: G800, border: '1px solid ' + G200, borderRadius: 4, padding: '1px 8px' }}>{t.points} pts</span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: G800, marginBottom: 5 }}>{t.summary}</div>
                        <div style={{ fontSize: 10, color: G400 }}><span style={{ color: TEAL }}>AC: </span>{t.ac}</div>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'metrics' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10 }}>
                  {[
                    { l: 'Cyclomatic Complexity',  v: result.metrics.cyclomaticComplexity, max: 15 },
                    { l: 'Duplicate Blocks',        v: result.metrics.duplicateBlocks,      max: 5  },
                    { l: 'Dead Code Lines',          v: result.metrics.deadCodeLines,        max: 25 },
                    { l: 'Hardcoded Values',         v: result.metrics.hardcodedValues,      max: 8  },
                    { l: 'Missing Error Handling',   v: result.metrics.missingErrorHandling, max: 5  },
                  ].map(function(m) {
                    var pct = Math.min((m.v / m.max) * 100, 100);
                    var c   = pct > 75 ? RED : pct > 45 ? AMBER : GREEN;
                    return (
                      <div key={m.l} style={{ background: WHITE, borderRadius: 10, padding: '13px 14px', border: '1px solid ' + G200 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                          <span style={{ fontSize: 11, color: G600 }}>{m.l}</span>
                          <span style={{ fontSize: 16, fontWeight: 700, color: c }}>{m.v}</span>
                        </div>
                        <div style={{ height: 5, background: G200, borderRadius: 3 }}>
                          <div style={{ height: '100%', width: pct + '%', background: c, borderRadius: 3 }}/>
                        </div>
                        <div style={{ fontSize: 9, color: G400, marginTop: 3 }}>max {m.max}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <footer style={{ background: WHITE, borderTop: '1px solid ' + G200, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN }}/>
          <span style={{ fontSize: 10, color: GREEN, fontWeight: 700 }}>Live</span>
        </div>
        {['PolicyCenter', 'BillingCenter', 'ClaimCenter', 'SonarQube (Prod)', 'JIRA REST (Prod)', 'Claude AI (Prod)'].map(function(t) {
          return <span key={t} style={{ fontSize: 9, color: G600, border: '1px solid ' + G200, padding: '2px 7px', borderRadius: 3, background: G100 }}>{t}</span>;
        })}
        <span style={{ marginLeft: 'auto', fontSize: 10, color: G400 }}>NTT DATA -- Tech Debt Radar 2025</span>
      </footer>
    </div>
  );
}
