import { Link, Route, Routes, useParams } from 'react-router-dom'
import { assignments } from './assignments/assignmentData'
import { BlogApp, ExpenseTrackerApp, MovieSearchApp } from './assignments/DataApps'
import { EmployeeDirectoryApp, PortfolioApp, StudentPortalApp, WeatherApp } from './assignments/Foundations'
import { OrderDashboardApp } from './assignments/OrderDashboard'
import { AuthenticationApp, ShoppingCartApp, TaskManagerApp } from './assignments/Productivity'
import { AttendanceReduxApp, EcommerceReduxApp } from './assignments/ReduxApps'
import './App.css'
import './assignments/assignmentApps.css'
import './assignments/ReduxApps.css'

function AssignmentContent() {
  const { assignmentId } = useParams()
  const assignment = assignments.find((item) => item.id === Number(assignmentId))
  if (!assignment) return <section className="assignment-view"><h1>Assignment not found</h1><Link className="back-button" to="/">← Back to assignments</Link></section>

  const content = {
    1: <PortfolioApp />,
    2: <StudentPortalApp />,
    3: <EmployeeDirectoryApp />,
    4: <WeatherApp />,
    5: <ShoppingCartApp />,
    6: <TaskManagerApp />,
    7: <AuthenticationApp />,
    8: <ExpenseTrackerApp />,
    9: <BlogApp />,
    10: <MovieSearchApp />,
    11: <OrderDashboardApp />,
    12: <EcommerceReduxApp />,
    13: <AttendanceReduxApp />,
  }[assignment.id]

  return <section className="assignment-view" aria-labelledby="assignment-title"><div className="assignment-topline"><Link className="back-button" to="/">← All assignments</Link><span>ASSIGNMENT {String(assignment.id).padStart(2, '0')} / 13</span></div>{content ? <div className="assignment-content">{content}</div> : <div className="assignment-heading"><span className="eyebrow">SPECIFICATION NEEDED</span><h1 id="assignment-title">{assignment.title}</h1><p>Share the requirements to add this assignment.</p></div>}</section>
}

function Dashboard() {
  return <section className="dashboard-content" aria-labelledby="page-title"><div className="welcome-row"><div><span className="eyebrow">YOUR WORKSPACE</span><h1 id="page-title">Assignments</h1><p className="page-description">Choose a project to open its working app.</p></div><div className="total-badge"><span>13</span> total assignments</div></div><div className="section-heading"><h2>All assignments</h2><span>01 — 13</span></div><div className="assignment-grid">{assignments.map((assignment) => <Link className={`assignment-card${assignment.ready ? '' : ' assignment-card-muted'}`} key={assignment.id} to={`/assignments/${assignment.id}`} aria-label={`Open ${assignment.title}`}><span className="card-topline"><span className="assignment-number">{String(assignment.id).padStart(2, '0')}</span><span className="card-arrow" aria-hidden="true">↗</span></span><span className="card-title">{assignment.title}</span><span className="card-description">{assignment.subtitle}</span><span className="card-caption">{assignment.ready ? 'Open assignment' : 'Specification needed'} <span aria-hidden="true">→</span></span></Link>)}</div><footer className="dashboard-footer"><span>STUDYSPACE</span><span>13 working apps <i /> Redux Toolkit coursework.</span></footer></section>
}

function AppShell() {
  return <div className="app-shell"><aside className="sidebar"><Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">A</span><span>Studyspace</span></Link><div className="sidebar-label">Workspace</div><Link className="nav-link is-active" to="/"><span className="nav-icon" aria-hidden="true">▦</span>Assignments<span className="nav-count">13</span></Link><div className="sidebar-note"><span className="note-dot" /><span>All your coursework,<br />in one place.</span></div><div className="sidebar-footer">MY LEARNING SPACE</div></aside><main className="main-area"><header className="topbar"><span className="breadcrumb"><Link to="/">Workspace</Link><span>/</span><span>React assignments</span></span><div className="profile" aria-label="Student profile"><span className="profile-avatar">S</span><span className="profile-name">Student</span></div></header><Routes><Route path="/" element={<Dashboard />} /><Route path="/assignments/:assignmentId/*" element={<AssignmentContent />} /><Route path="*" element={<Dashboard />} /></Routes></main></div>
}

export default function App() {
  return <AppShell />
}
