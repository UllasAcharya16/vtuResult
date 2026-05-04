'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const SUBJECT_COLORS = [
  { bg: 'rgba(139,92,246,0.2)', text: '#a78bfa', emoji: '∑' },
  { bg: 'rgba(59,130,246,0.2)', text: '#60a5fa', emoji: '⚛' },
  { bg: 'rgba(6,182,212,0.2)', text: '#22d3ee', emoji: '⚗' },
  { bg: 'rgba(16,185,129,0.2)', text: '#34d399', emoji: '💻' },
  { bg: 'rgba(245,158,11,0.2)', text: '#fbbf24', emoji: '⚡' },
  { bg: 'rgba(236,72,153,0.2)', text: '#f472b6', emoji: '📝' },
];

export default function FacultyPage() {
  const [subjects, setSubjects] = useState([]);
  const [usn, setUsn] = useState('');
  const [studentName, setStudentName] = useState('');
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [prefillLoading, setPrefillLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [studentList, setStudentList] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  useEffect(() => {
    fetch('/api/subjects')
      .then((r) => r.json())
      .then((data) => {
        setSubjects(data.subjects || []);
        const initMarks = {};
        (data.subjects || []).forEach((s) => (initMarks[s.id] = ''));
        setMarks(initMarks);
      });
    loadStudentList();
  }, []);

  const loadStudentList = async () => {
    setListLoading(true);
    try {
      const res = await fetch('/api/marks');
      const data = await res.json();
      setStudentList(data.students || []);
    } catch { /* ignore */ }
    finally { setListLoading(false); }
  };

  // Prefill existing data when USN is typed (debounced)
  useEffect(() => {
    if (!usn.trim() || usn.trim().length < 5) return;
    const timer = setTimeout(async () => {
      setPrefillLoading(true);
      try {
        const res = await fetch(`/api/marks?usn=${encodeURIComponent(usn.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setStudentName(data.name || '');
          const m = {};
          data.rows.forEach((row) => {
            m[row.subjectId] = row.obtainedMarks !== null ? String(row.obtainedMarks) : '';
          });
          setMarks(m);
        }
      } catch { /* student not found yet */ }
      finally { setPrefillLoading(false); }
    }, 700);
    return () => clearTimeout(timer);
  }, [usn]);

  const handleMarkChange = (id, val) => setMarks((prev) => ({ ...prev, [id]: val }));

  const showAlert = (type, msg) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usn.trim()) return showAlert('error', 'Please enter a USN.');
    if (!studentName.trim()) return showAlert('error', 'Please enter student name.');
    setLoading(true);
    try {
      const res = await fetch('/api/marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usn: usn.trim(), studentName: studentName.trim(), marks }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save marks');
      showAlert('success', `✓ Marks saved for ${studentName} (${usn.toUpperCase()})`);
      loadStudentList();
    } catch (err) {
      showAlert('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setUsn('');
    setStudentName('');
    const m = {};
    subjects.forEach((s) => (m[s.id] = ''));
    setMarks(m);
    setAlert(null);
  };

  return (
    <div className="page-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <Link className="navbar-brand" href="/">
          <div className="brand-dot" />
          EduMarks
        </Link>
        <div className="navbar-links">
          <Link className="nav-link active" href="/faculty">Faculty</Link>
          <Link className="nav-link" href="/student">Student</Link>
        </div>
      </nav>

      {/* Header */}
      <div className="page-header">
        <div className="page-badge badge-faculty">🎓 Faculty Portal</div>
        <h1 className="page-title">Enter Student Marks</h1>
        <p className="page-subtitle">
          Add or update marks for a student using their USN. Existing data will be prefilled automatically.
        </p>
      </div>

      {/* Form Card */}
      <div className="card">
        {alert && (
          <div className={`alert alert-${alert.type}`}>{alert.msg}</div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Student Info */}
          <div className="form-row" style={{ marginBottom: 28 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="usn-input">USN (University Seat Number)</label>
              <input
                id="usn-input"
                type="text"
                value={usn}
                onChange={(e) => setUsn(e.target.value.toUpperCase())}
                placeholder="e.g. 1MS21CS042"
                style={{ fontFamily: 'monospace', letterSpacing: '0.05em' }}
              />
              {prefillLoading && (
                <p style={{ fontSize: '0.75rem', color: 'var(--accent-blue-light)', marginTop: 6 }}>
                  ⟳ Fetching existing data…
                </p>
              )}
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="student-name">Student Full Name</label>
              <input
                id="student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Aryan Sharma"
              />
            </div>
          </div>

          {/* Subject Marks */}
          <div className="section-label">
            <span /> Subject-wise Marks{' '}
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 4 }}>
              (Pass ≥ 40 marks)
            </span>
          </div>

          <div className="marks-grid">
            {subjects.map((sub, i) => {
              const color = SUBJECT_COLORS[i % SUBJECT_COLORS.length];
              const val = Number(marks[sub.id]);
              const pct = marks[sub.id] !== '' && !isNaN(val)
                ? Math.round((val / sub.maxMarks) * 100)
                : null;
              return (
                <div key={sub.id} className="marks-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <div className="subject-icon" style={{ background: color.bg, color: color.text }}>
                      {color.emoji}
                    </div>
                    <label
                      htmlFor={`marks-${sub.id}`}
                      style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 600, textTransform: 'none', letterSpacing: 0 }}
                    >
                      {sub.name}
                    </label>
                  </div>
                  <input
                    id={`marks-${sub.id}`}
                    type="number"
                    min="0"
                    max={sub.maxMarks}
                    value={marks[sub.id] ?? ''}
                    onChange={(e) => handleMarkChange(sub.id, e.target.value)}
                    placeholder="—"
                  />
                  <div className="max-label" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    <span>Max: {sub.maxMarks}</span>
                    {pct !== null && (
                      <span style={{ color: pct >= 40 ? '#34d399' : '#f87171', fontWeight: 600 }}>
                        {pct}% {pct >= 40 ? '✓' : '✕'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
            <button
              id="submit-marks-btn"
              type="submit"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={loading}
            >
              {loading
                ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Saving…</>
                : '✓  Save Marks'}
            </button>
            <button
              type="button"
              id="clear-form-btn"
              className="btn btn-secondary"
              onClick={handleClear}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* Student List */}
      <div style={{ width: '100%', maxWidth: 800, marginTop: 40 }}>
        <div className="section-label" style={{ marginBottom: 16 }}>
          <span /> Enrolled Students
          {listLoading && <div className="spinner" style={{ width: 14, height: 14, marginLeft: 8 }} />}
        </div>
        {studentList.length === 0 && !listLoading ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            No students enrolled yet.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="marks-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>USN</th>
                  <th>Student Name</th>
                  <th>Subjects Entered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {studentList.map((s, i) => (
                  <tr key={s.usn}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{i + 1}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--accent-blue-light)' }}>{s.usn}</td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td>
                      <span style={{
                        padding: '2px 10px',
                        borderRadius: 100,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: s.marksEntered === 6 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.12)',
                        color: s.marksEntered === 6 ? '#34d399' : '#fbbf24',
                      }}>
                        {s.marksEntered} / 6
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setUsn(s.usn)}
                        style={{
                          padding: '4px 12px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.75rem',
                          background: 'rgba(59,130,246,0.1)',
                          color: 'var(--accent-blue-light)',
                          border: '1px solid rgba(59,130,246,0.2)',
                          cursor: 'pointer',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
