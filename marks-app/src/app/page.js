import Link from 'next/link';

export default function Home() {
  return (
    <div className="page-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <a className="navbar-brand" href="/">
          <div className="brand-dot" />
          EduMarks
        </a>
        <div className="navbar-links">
          <Link className="nav-link" href="/faculty">Faculty</Link>
          <Link className="nav-link" href="/student">Student</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="page-header" style={{ marginBottom: 64, maxWidth: 700 }}>
        <div className="page-badge badge-student" style={{ marginBottom: 20 }}>
          ✦ Student Result Management System
        </div>
        <h1 className="page-title" style={{ fontSize: '3rem' }}>
          Manage &amp; View Academic Results
        </h1>
        <p className="page-subtitle">
          A unified portal for faculty to record marks and for students to
          instantly retrieve their results, grades, and performance analytics using their USN.
        </p>
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, width: '100%', maxWidth: 700 }}>
        {/* Faculty Card */}
        <Link href="/faculty" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(17,24,39,1) 60%)', borderColor: 'rgba(139,92,246,0.25)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 20, width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(139,92,246,0.15)', borderRadius: 12 }}>
              🎓
            </div>
            <div className="page-badge badge-faculty" style={{ marginBottom: 14 }}>Faculty Portal</div>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.4rem', fontWeight: 700, marginBottom: 10, color: 'var(--text-primary)' }}>
              Add Student Marks
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Enter and update marks for all 6 subjects for any student using their unique USN. Secure faculty login required.
            </p>
            <div style={{ marginTop: 24, fontSize: '0.85rem', color: '#a78bfa', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              Open Faculty Portal →
            </div>
          </div>
        </Link>

        {/* Student Card */}
        <Link href="/student" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(17,24,39,1) 60%)', borderColor: 'rgba(59,130,246,0.25)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 20, width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(59,130,246,0.15)', borderRadius: 12 }}>
              📊
            </div>
            <div className="page-badge badge-student" style={{ marginBottom: 14 }}>Student Portal</div>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.4rem', fontWeight: 700, marginBottom: 10, color: 'var(--text-primary)' }}>
              View My Results
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Enter your USN to instantly view your marks, subject-wise grades, total score, percentage, and final result.
            </p>
            <div style={{ marginTop: 24, fontSize: '0.85rem', color: 'var(--accent-blue-light)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              Open Student Portal →
            </div>
          </div>
        </Link>
      </div>

      {/* Feature highlights */}
      <div style={{ width: '100%', maxWidth: 700, marginTop: 48, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          { icon: '🗄️', label: 'MongoDB Storage', desc: 'Persistent database storage' },
          { icon: '🔐', label: 'Secure Login', desc: 'Faculty-only access control' },
          { icon: '📈', label: 'Grade System', desc: 'O / A+ / A / B+ / B / C / F' },
        ].map((f) => (
          <div key={f.label} style={{ padding: '18px 20px', background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{f.icon}</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{f.label}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
