'use client';

import { useState } from 'react';
import Link from 'next/link';

const SUBJECT_COLORS = [
  { bg: 'rgba(139,92,246,0.2)', text: '#a78bfa', emoji: '∑' },
  { bg: 'rgba(59,130,246,0.2)', text: '#60a5fa', emoji: '⚛' },
  { bg: 'rgba(6,182,212,0.2)', text: '#22d3ee', emoji: '⚗' },
  { bg: 'rgba(16,185,129,0.2)', text: '#34d399', emoji: '💻' },
  { bg: 'rgba(245,158,11,0.2)', text: '#fbbf24', emoji: '⚡' },
  { bg: 'rgba(236,72,153,0.2)', text: '#f472b6', emoji: '📝' },
];

const GRADE_COLORS = {
  'O':  { bg: 'rgba(16,185,129,0.2)', color: '#34d399', border: 'rgba(16,185,129,0.4)' },
  'A+': { bg: 'rgba(6,182,212,0.15)', color: '#22d3ee', border: 'rgba(6,182,212,0.35)' },
  'A':  { bg: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: 'rgba(59,130,246,0.3)' },
  'B+': { bg: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: 'rgba(139,92,246,0.3)' },
  'B':  { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.28)' },
  'C':  { bg: 'rgba(236,72,153,0.12)', color: '#f472b6', border: 'rgba(236,72,153,0.25)' },
  'F':  { bg: 'rgba(239,68,68,0.12)',  color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  'N/A':{ bg: 'rgba(100,116,139,0.15)', color: 'var(--text-muted)', border: 'rgba(100,116,139,0.2)' },
};

function getProgressColor(pct) {
  if (pct >= 75) return 'var(--accent-green)';
  if (pct >= 40) return 'var(--accent-blue)';
  return 'var(--accent-red)';
}

export default function StudentPage() {
  const [usnInput, setUsnInput] = useState('');
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const usn = usnInput.trim().toUpperCase();
    if (!usn) return;

    setLoading(true);
    setError('');
    setStudentData(null);

    try {
      const res = await fetch(`/api/marks?usn=${encodeURIComponent(usn)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No result found');
      setStudentData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const stats = studentData
    ? (() => {
        const entered = studentData.rows.filter((r) => r.obtainedMarks !== null);
        const totalObtained = entered.reduce((s, r) => s + r.obtainedMarks, 0);
        const totalMax = entered.reduce((s, r) => s + r.maxMarks, 0);
        const passed = entered.filter((r) => r.result === 'PASS').length;
        const pct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

        let grade = 'N/A';
        if (totalMax > 0) {
          if (pct >= 90) grade = 'O';
          else if (pct >= 80) grade = 'A+';
          else if (pct >= 70) grade = 'A';
          else if (pct >= 60) grade = 'B+';
          else if (pct >= 50) grade = 'B';
          else if (pct >= 40) grade = 'C';
          else grade = 'F';
        }

        return { totalObtained, totalMax, passed, pct, entered: entered.length, grade };
      })()
    : null;

  return (
    <div className="page-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <Link className="navbar-brand" href="/">
          <div className="brand-dot" />
          EduMarks
        </Link>
        <div className="navbar-links">
          <Link className="nav-link" href="/faculty">Faculty</Link>
          <Link className="nav-link active" href="/student">Student</Link>
        </div>
      </nav>

      {/* Header */}
      <div className="page-header">
        <div className="page-badge badge-student">📊 Student Portal</div>
        <h1 className="page-title">View Your Results</h1>
        <p className="page-subtitle">
          Enter your University Seat Number (USN) to view your marks, grades, and results across all subjects.
        </p>
      </div>

      {/* Search Box */}
      <div className="search-container">
        <form id="usn-search-form" onSubmit={handleSearch}>
          <div className="search-box">
            <input
              id="usn-search-input"
              type="text"
              value={usnInput}
              onChange={(e) => setUsnInput(e.target.value.toUpperCase())}
              placeholder="Enter your USN…"
              style={{ fontFamily: 'monospace', letterSpacing: '0.05em', fontSize: '1rem' }}
              autoFocus
            />
            <button
              id="search-btn"
              type="submit"
              className="btn btn-primary"
              disabled={loading || !usnInput.trim()}
              style={{ whiteSpace: 'nowrap' }}
            >
              {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : 'Search'}
            </button>
          </div>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error" style={{ width: '100%', maxWidth: 800 }}>
          ✕ {error}
        </div>
      )}

      {/* Empty / Initial State */}
      {!loading && !studentData && !error && (
        <div className="state-center">
          <div className="state-icon">🔍</div>
          <p className="state-text">Enter your USN above to see your marks</p>
          <p className="state-sub">Your marks will appear here after the faculty has entered them</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="state-center">
          <div className="spinner" style={{ width: 44, height: 44 }} />
          <p className="state-text">Fetching your results…</p>
        </div>
      )}

      {/* Results */}
      {studentData && (
        <>
          {/* Student Info Card */}
          <div className="student-info-card">
            <div className="student-details">
              <div className="student-avatar">
                {studentData.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="student-name">{studentData.name}</div>
                <div className="student-usn">{studentData.usn}</div>
              </div>
            </div>
            <div className="student-stats">
              <div className="stat-item">
                <div className="stat-value">{stats.pct}%</div>
                <div className="stat-label">Percentage</div>
              </div>
              <div className="stat-item">
                <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{stats.passed}</div>
                <div className="stat-label">Passed</div>
              </div>
              <div className="stat-item">
                <div
                  className="stat-value"
                  style={{ color: GRADE_COLORS[stats.grade]?.color || 'var(--text-primary)' }}
                >
                  {stats.grade}
                </div>
                <div className="stat-label">Grade</div>
              </div>
              <div className="stat-item">
                <div className="stat-value" style={{ color: 'var(--text-secondary)' }}>{stats.entered}/6</div>
                <div className="stat-label">Entered</div>
              </div>
            </div>
          </div>

          {/* Marks Table */}
          <div className="table-wrapper">
            <table className="marks-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Subject</th>
                  <th>Max Marks</th>
                  <th>Obtained</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {studentData.rows.map((row, i) => {
                  const color = SUBJECT_COLORS[i % SUBJECT_COLORS.length];
                  const pct = row.obtainedMarks !== null
                    ? Math.round((row.obtainedMarks / row.maxMarks) * 100)
                    : 0;
                  const gc = GRADE_COLORS[row.grade] || GRADE_COLORS['N/A'];
                  return (
                    <tr key={row.subjectId}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{i + 1}</td>
                      <td>
                        <div className="subject-cell">
                          <div className="subject-icon" style={{ background: color.bg, color: color.text }}>
                            {color.emoji}
                          </div>
                          <span className="subject-name">{row.subjectName}</span>
                        </div>
                      </td>
                      <td className="max-marks">{row.maxMarks}</td>
                      <td>
                        {row.obtainedMarks !== null ? (
                          <span className="marks-score score-highlight">{row.obtainedMarks}</span>
                        ) : (
                          <span className="marks-score score-na">N/A</span>
                        )}
                      </td>
                      <td>
                        {row.obtainedMarks !== null ? (
                          <>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{pct}%</div>
                            <div className="progress-bar-wrap">
                              <div
                                className="progress-bar-fill"
                                style={{ width: `${pct}%`, background: getProgressColor(pct) }}
                              />
                            </div>
                          </>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                        )}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '3px 10px',
                          borderRadius: 100,
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          background: gc.bg,
                          color: gc.color,
                          border: `1px solid ${gc.border}`,
                        }}>
                          {row.grade}
                        </span>
                      </td>
                      <td>
                        <span className={`result-badge ${
                          row.result === 'PASS' ? 'result-pass' : row.result === 'FAIL' ? 'result-fail' : 'result-na'
                        }`}>
                          {row.result === 'PASS' && '✓ '}
                          {row.result === 'FAIL' && '✕ '}
                          {row.result}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Overall Summary */}
          {stats.entered > 0 && (
            <div style={{
              width: '100%',
              maxWidth: 800,
              marginTop: 20,
              padding: '20px 28px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Total Score</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.4rem', fontWeight: 700, color: getProgressColor(stats.pct) }}>
                  {stats.totalObtained} / {stats.totalMax}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                {/* Grade badge */}
                <div style={{
                  padding: '8px 20px',
                  borderRadius: 100,
                  fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 700,
                  fontSize: '1rem',
                  background: (GRADE_COLORS[stats.grade] || GRADE_COLORS['N/A']).bg,
                  color: (GRADE_COLORS[stats.grade] || GRADE_COLORS['N/A']).color,
                  border: `1px solid ${(GRADE_COLORS[stats.grade] || GRADE_COLORS['N/A']).border}`,
                }}>
                  Grade: {stats.grade}
                </div>
                {/* Pass/Fail badge */}
                <div style={{
                  padding: '8px 20px',
                  borderRadius: 100,
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  background: stats.pct >= 40 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.12)',
                  color: stats.pct >= 40 ? '#34d399' : '#f87171',
                  border: `1px solid ${stats.pct >= 40 ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.25)'}`,
                }}>
                  {stats.pct >= 40 ? '✓ PASS' : '✕ FAIL'} — {stats.pct}%
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
