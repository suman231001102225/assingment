import { useMemo, useState } from 'react'

function PortfolioHeader() {
  return <header className="portfolio-header"><a className="portfolio-logo" href="#portfolio">AK<span>.</span></a><span>Frontend developer / Student</span></header>
}

function PortfolioNav() {
  return <nav className="portfolio-nav" aria-label="Portfolio sections">{[['About', 'about'], ['Education', 'education'], ['Skills', 'skills'], ['Contact', 'contact']].map(([label, id]) => <a href={`#${id}`} key={id}>{label}</a>)}</nav>
}

function PortfolioAbout() {
  return <section className="portfolio-about" id="about"><span className="app-kicker">A LITTLE ABOUT ME</span><h2>Curious by nature.<br /><em>Builder by choice.</em></h2><p>I’m a computer science student who enjoys turning ideas into useful, thoughtful web experiences. I’m learning React one project at a time and looking for problems worth solving.</p></section>
}

function PortfolioEducation() {
  return <section className="portfolio-section" id="education"><span className="app-kicker">01 / EDUCATION</span><h3>Where I’m learning</h3><div className="portfolio-row"><div><strong>Bachelor of Computer Applications</strong><span>Computer Science</span></div><span>2023 — Present</span></div></section>
}

function PortfolioSkills() {
  const skills = ['React', 'JavaScript', 'HTML & CSS', 'Responsive design', 'Git', 'Problem solving']
  return <section className="portfolio-section" id="skills"><span className="app-kicker">02 / TOOLKIT</span><h3>Skills in progress</h3><div className="skill-list">{skills.map((skill) => <span key={skill}>{skill}</span>)}</div></section>
}

function PortfolioContact() {
  return <section className="portfolio-contact" id="contact"><span className="app-kicker">03 / SAY HELLO</span><h3>Let’s make something useful.</h3><a href="mailto:hello@example.com">hello@example.com <span aria-hidden="true">↗</span></a></section>
}

function PortfolioFooter() {
  return <footer className="portfolio-footer"><span>© {new Date().getFullYear()} Alex Kumar</span><span>Built with React</span></footer>
}

export function PortfolioApp() {
  return <div className="assignment-app portfolio-app" id="portfolio"><PortfolioHeader /><PortfolioNav /><main className="portfolio-main"><div className="portfolio-intro"><span className="app-kicker">PORTFOLIO / 2026</span><h1>Alex Kumar</h1><p>Learning to build for the web.</p></div><PortfolioAbout /><div className="portfolio-columns"><PortfolioEducation /><PortfolioSkills /></div><PortfolioContact /></main><PortfolioFooter /></div>
}

const initialStudents = [
  { id: 1, name: 'Maya Chen', roll: 'CS-24018', department: 'Computer Science', semester: 4, cgpa: 9.2, photo: 'https://i.pravatar.cc/120?img=47' },
  { id: 2, name: 'Noah Williams', roll: 'IT-24027', department: 'Information Technology', semester: 4, cgpa: 8.6, photo: 'https://i.pravatar.cc/120?img=12' },
  { id: 3, name: 'Aisha Patel', roll: 'CS-23011', department: 'Computer Science', semester: 6, cgpa: 9.7, photo: 'https://i.pravatar.cc/120?img=44' },
  { id: 4, name: 'Leo Martin', roll: 'DS-24032', department: 'Data Science', semester: 4, cgpa: 7.9, photo: 'https://i.pravatar.cc/120?img=60' },
]

function StudentCard({ student }) {
  return <article className="student-card"><img src={student.photo} alt={`${student.name} portrait`} /><div className="student-info"><h3>{student.name}</h3><p>{student.roll} · {student.department}</p><p>Semester {student.semester}</p></div><div className="student-gpa"><strong>{student.cgpa.toFixed(1)}</strong><span>CGPA</span></div></article>
}

function StudentList({ students }) {
  return <div className="student-list">{students.map((student) => <StudentCard key={student.id} student={student} />)}</div>
}

export function StudentPortalApp() {
  const [sortOrder, setSortOrder] = useState('high')
  const sortedStudents = useMemo(() => [...initialStudents].sort((first, second) => sortOrder === 'high' ? second.cgpa - first.cgpa : first.cgpa - second.cgpa), [sortOrder])
  return <div className="assignment-app portal-app"><header className="app-local-header"><div><span className="app-kicker">CAMPUS / STUDENTS</span><h1>Student directory</h1></div><span className="portal-count">{sortedStudents.length} students</span></header><section className="app-toolbar"><p>Student information, all in one place.</p><label className="inline-field">Sort by CGPA<select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}><option value="high">Highest first</option><option value="low">Lowest first</option></select></label></section><StudentList students={sortedStudents} /><footer className="app-local-footer">Student portal <span>Data passed through component props</span></footer></div>
}

const employeeFields = ['name', 'employeeId', 'department', 'gender', 'phone', 'localAddress', 'permanentAddress']
const emptyEmployee = { name: '', employeeId: '', department: '', gender: '', phone: '', localAddress: '', permanentAddress: '' }
const starterEmployees = [
  { ...emptyEmployee, id: 1, name: 'Jordan Lee', employeeId: 'FM-1042', department: 'Field Operations', gender: 'Non-binary', phone: '555-0134', localAddress: '18 Orchard Road', permanentAddress: '4 Green Valley' },
  { ...emptyEmployee, id: 2, name: 'Amara Johnson', employeeId: 'FM-1088', department: 'Animal Care', gender: 'Female', phone: '555-0191', localAddress: '9 Meadow Lane', permanentAddress: '82 Pine Street' },
]
const employeeLabels = { name: 'Name', employeeId: 'Employee ID', department: 'Department', gender: 'Gender', phone: 'Phone number', localAddress: 'Local address', permanentAddress: 'Permanent address' }

export function EmployeeDirectoryApp() {
  const [employees, setEmployees] = useState(starterEmployees)
  const [form, setForm] = useState(emptyEmployee)
  const [editingId, setEditingId] = useState(null)
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('All departments')
  const departments = [...new Set(employees.map((employee) => employee.department))]
  const visibleEmployees = employees.filter((employee) => `${employee.name} ${employee.employeeId} ${employee.department}`.toLowerCase().includes(query.toLowerCase()) && (department === 'All departments' || employee.department === department))

  function saveEmployee(event) {
    event.preventDefault()
    if (editingId) setEmployees((current) => current.map((employee) => employee.id === editingId ? { ...form, id: editingId } : employee))
    else setEmployees((current) => [...current, { ...form, id: Date.now() }])
    setForm(emptyEmployee)
    setEditingId(null)
  }

  function editEmployee(employee) {
    setForm(Object.fromEntries(employeeFields.map((field) => [field, employee[field]])))
    setEditingId(employee.id)
  }

  return <div className="assignment-app employee-app"><header className="app-local-header"><div><span className="app-kicker">FARM / PEOPLE</span><h1>Employee directory</h1></div><div className="employee-total"><strong>{employees.length}</strong><span>employees</span></div></header><div className="employee-layout"><section className="employee-panel"><div className="panel-heading"><h2>{editingId ? 'Edit employee' : 'Add employee'}</h2><span>All fields required</span></div><form className="employee-form" onSubmit={saveEmployee}>{employeeFields.map((field) => <label key={field} className={field.endsWith('Address') ? 'field-wide' : ''}>{employeeLabels[field]}<input required value={form[field]} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} /></label>)}<div className="form-actions"><button className="primary-button" type="submit">{editingId ? 'Save changes' : 'Add employee'}</button>{editingId && <button className="text-button" type="button" onClick={() => { setEditingId(null); setForm(emptyEmployee) }}>Cancel</button>}</div></form></section><section className="employee-panel directory-panel"><div className="panel-heading"><h2>People</h2><span>{visibleEmployees.length} shown</span></div><div className="directory-controls"><input aria-label="Search employees" placeholder="Search people…" value={query} onChange={(event) => setQuery(event.target.value)} /><select aria-label="Filter by department" value={department} onChange={(event) => setDepartment(event.target.value)}><option>All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select></div><div className="employee-list">{visibleEmployees.map((employee) => <article className="employee-row" key={employee.id}><div className="employee-avatar">{employee.name.split(' ').map((part) => part[0]).join('')}</div><div className="employee-summary"><strong>{employee.name}</strong><span>{employee.employeeId} · {employee.department}</span><small>{employee.gender} · {employee.phone}</small><small>{employee.localAddress} / {employee.permanentAddress}</small></div><div className="row-actions"><button type="button" onClick={() => editEmployee(employee)}>Edit</button><button type="button" onClick={() => setEmployees((current) => current.filter((item) => item.id !== employee.id))}>Delete</button></div></article>)}{visibleEmployees.length === 0 && <p className="empty-message">No employees match your search.</p>}</div></section></div></div>
}

export function WeatherApp() {
  const [city, setCity] = useState('London')
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('weather-api-key') || '')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function searchWeather(event) {
    event.preventDefault()
    if (!apiKey.trim()) { setError('Enter your OpenWeatherMap API key to search.'); return }
    setLoading(true)
    setError('')
    setWeather(null)
    localStorage.setItem('weather-api-key', apiKey.trim())
    try {
      const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${encodeURIComponent(apiKey.trim())}&units=metric`)
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Weather service request failed.')
      setWeather(result)
    } catch (requestError) {
      setError(requestError.message || 'Could not load weather. Check your connection and API key.')
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (timestamp, timezone) => new Date((timestamp + timezone) * 1000).toLocaleTimeString('en', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' })
  return <div className="assignment-app weather-app"><header className="app-local-header"><div><span className="app-kicker">LIVE CONDITIONS</span><h1>Weather</h1></div><span className="weather-sun" aria-hidden="true">☼</span></header><form className="weather-search" onSubmit={searchWeather}><label>City<input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Search a city" required /></label><label>OpenWeatherMap API key<input value={apiKey} onChange={(event) => setApiKey(event.target.value)} type="password" placeholder="Enter API key" autoComplete="off" /></label><button className="primary-button" disabled={loading}>{loading ? 'Loading…' : 'Get weather'}</button></form>{error && <p className="inline-error" role="alert">{error}</p>}{loading && <div className="loading-state" role="status">Fetching current conditions…</div>}{weather && <section className="weather-result"><div className="weather-main"><div><span className="weather-place">{weather.name}, {weather.sys.country}</span><div className="weather-temperature">{Math.round(weather.main.temp)}°</div><span className="weather-description">{weather.weather[0].description}</span></div><img src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`} alt={weather.weather[0].description} /></div><div className="weather-stats"><div><span>Humidity</span><strong>{weather.main.humidity}%</strong></div><div><span>Wind speed</span><strong>{weather.wind.speed} m/s</strong></div><div><span>Sunrise</span><strong>{formatTime(weather.sys.sunrise, weather.timezone)}</strong></div><div><span>Sunset</span><strong>{formatTime(weather.sys.sunset, weather.timezone)}</strong></div></div></section>}{!weather && !loading && !error && <div className="weather-placeholder"><span aria-hidden="true">☀</span><p>Search a city to see its current forecast.</p></div>}</div>
}
