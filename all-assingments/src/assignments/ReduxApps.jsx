import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  attendanceActions, authActions, cartActions, fetchProducts, filterActions,
  orderActions, preferenceActions, productsSelectors, studentActions,
  selectCart, selectCartTotals, selectFilteredStudents,
} from '../store'

const money = (value) => `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function LoginGate({ children }) {
  const user = useSelector((state) => state.auth.user)
  return user ? children : <Navigate to="login" replace />
}

export function EcommerceReduxApp() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const products = useSelector(productsSelectors.selectAll)
  const status = useSelector((state) => state.products.status)
  const error = useSelector((state) => state.products.error)
  const cart = useSelector(selectCart)
  const totals = useSelector(selectCartTotals)
  const preferences = useSelector((state) => state.preferences)
  const auth = useSelector((state) => state.auth)
  const [view, setView] = useState('shop')

  useEffect(() => { if (status === 'idle') dispatch(fetchProducts()) }, [dispatch, status])

  const categories = ['All', ...new Set(products.map((product) => product.category))]
  const visible = useMemo(() => {
    const filtered = products.filter((product) => (preferences.category === 'All' || product.category === preferences.category) && (!preferences.search || `${product.title} ${product.category}`.toLowerCase().includes(preferences.search.toLowerCase())))
    return [...filtered].sort((a, b) => preferences.sort === 'low' ? a.price - b.price : preferences.sort === 'high' ? b.price - a.price : preferences.sort === 'name' ? a.title.localeCompare(b.title) : a.id - b.id)
  }, [products, preferences])

  const add = (product) => dispatch(cartActions.addToCart(product))

  return <div className="assignment-app redux-app">
    <header className="redux-header"><div><span className="app-kicker">ASSIGNMENT 12 / REDUX TOOLKIT</span><h1>North &amp; Main</h1></div><div className="redux-header-actions"><button className="secondary-button" onClick={() => setView(view === 'cart' ? 'shop' : 'cart')}>Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})</button><button className="secondary-button" onClick={() => auth.user ? dispatch(authActions.logout()) : navigate('login')}>{auth.user ? 'Logout' : 'Login'}</button></div></header>

    {view === 'cart' ? <div className="ecommerce-layout"><main className="ecommerce-main">
      <div className="redux-section-heading"><div><span className="app-kicker">YOUR ORDER</span><h2>Shopping cart</h2></div><button className="text-button" onClick={() => setView('shop')}>Continue shopping</button></div>
      {cart.length === 0 ? <div className="empty-message">Your cart is empty.</div> : <div className="cart-list">{cart.map((item) => <article className="cart-row" key={item.id}><img src={item.image} alt="" /><div><h3>{item.title}</h3><span>{item.category}</span></div><div className="cart-quantity"><button onClick={() => dispatch(cartActions.updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}>−</button><span>{item.quantity}</span><button onClick={() => dispatch(cartActions.updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}>+</button></div><strong>{money(item.price * item.quantity)}</strong><button className="danger-button" onClick={() => dispatch(cartActions.removeFromCart(item.id))}>Remove</button></article>)}</div>}
    </main><aside className="checkout-panel"><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><strong>{money(totals.subtotal)}</strong></div><div className="summary-line"><span>Discount</span><strong>−{money(totals.discount)}</strong></div><div className="summary-line"><span>Tax</span><strong>{money(totals.tax)}</strong></div><div className="summary-total"><span>Total</span><strong>{money(totals.total)}</strong></div><button className="primary-button" disabled={!cart.length || !auth.user} onClick={() => navigate('checkout')}>Proceed to checkout</button>{!auth.user && <small>Sign in to complete checkout.</small>}</aside></div> : <>
      <div className="commerce-controls"><label>Search<input value={preferences.search} onChange={(event) => dispatch(preferenceActions.setPreference({ key: 'search', value: event.target.value }))} placeholder="Search products" /></label><label>Category<select value={preferences.category} onChange={(event) => dispatch(preferenceActions.setPreference({ key: 'category', value: event.target.value }))}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Sort<select value={preferences.sort} onChange={(event) => dispatch(preferenceActions.setPreference({ key: 'sort', value: event.target.value }))}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name</option></select></label></div>
      {status === 'loading' && <div className="loading-state">Loading catalog…</div>}
      {status === 'failed' && <div className="inline-error">API unavailable. Showing a fallback catalog. {error}</div>}
      {visible.length === 0 ? <div className="empty-message">No products match your filters.</div> : <div className="product-grid">{visible.map((product) => <article className="product-card" key={product.id}><button className="product-image-button" onClick={() => navigate(`product/${product.id}`)}><img src={product.image} alt={product.title} /></button><span className="product-category">{product.category}</span><h3>{product.title}</h3><div className="product-card-footer"><strong>{money(product.price)}</strong><button className="small-primary" onClick={() => add(product)}>Add</button></div></article>)}</div>}
    </>}

    <Routes><Route path="login" element={<CommerceLogin />} /><Route path="product/:productId" element={<CommerceProduct />} /><Route path="checkout" element={<LoginGate><CommerceCheckout onDone={() => setView('shop')} /></LoginGate>} /></Routes>
  </div>
}

function CommerceLogin() {
  const dispatch = useDispatch(); const navigate = useNavigate(); const [email, setEmail] = useState('student@example.com'); const [password, setPassword] = useState('password')
  const submit = (event) => { event.preventDefault(); if (email && password) { dispatch(authActions.login({ email, name: email.split('@')[0] })); navigate('/assignments/12') } }
  return <div className="redux-modal"><form onSubmit={submit}><span className="app-kicker">SECURE SESSION</span><h2>Sign in</h2><label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><button className="primary-button" type="submit">Continue</button></form></div>
}

function CommerceProduct() {
  const { productId } = useParams(); const dispatch = useDispatch(); const product = useSelector((state) => productsSelectors.selectById(state, Number(productId))); const navigate = useNavigate()
  if (!product) return <div className="redux-modal"><div className="empty-message">Product not found.</div></div>
  return <div className="redux-modal"><button className="text-button" onClick={() => navigate('/assignments/12')}>← Back to products</button><div className="product-detail"><img src={product.image} alt={product.title} /><div><span className="product-category">{product.category}</span><h2>{product.title}</h2><p>{product.description}</p><strong>{money(product.price)}</strong><button className="primary-button" onClick={() => dispatch(cartActions.addToCart(product))}>Add to cart</button></div></div></div>
}

function CommerceCheckout({ onDone }) {
  const dispatch = useDispatch(); const cart = useSelector(selectCart); const totals = useSelector(selectCartTotals); const orders = useSelector((state) => state.orders); const user = useSelector((state) => state.auth.user); const navigate = useNavigate(); const [complete, setComplete] = useState(false)
  const placeOrder = () => { if (!cart.length) return; const order = { id: `ORD-${Date.now().toString().slice(-6)}`, date: new Date().toISOString(), customer: user.name, items: cart.length, total: totals.total, status: 'Confirmed' }; dispatch(orderActions.placeOrder(order)); dispatch(cartActions.clearCart()); setComplete(true) }
  if (complete) return <div className="redux-modal confirmation"><span className="confirmation-mark">✓</span><h2>Order confirmed</h2><p>Your order has been placed.</p><button className="primary-button" onClick={() => { onDone(); navigate('/assignments/12') }}>Return to store</button></div>
  return <div className="redux-modal"><h2>Checkout</h2><div className="checkout-grid"><label>Cardholder<input defaultValue={user?.name || ''} /></label><label>Card number<input placeholder="4242 4242 4242 4242" /></label><label>Expiry<input placeholder="MM/YY" /></label><label>CVV<input placeholder="123" /></label></div><div className="summary-total"><span>Final total</span><strong>{money(totals.total)}</strong></div><button className="primary-button" disabled={!cart.length} onClick={placeOrder}>Place order</button><h3>Recent orders</h3>{orders.length ? orders.slice(0, 3).map((order) => <div className="order-mini" key={order.id}><span>{order.id}</span><strong>{money(order.total)}</strong><small>{order.status}</small></div>) : <small>No previous orders.</small>}</div>
}

export function AttendanceReduxApp() {
  const dispatch = useDispatch()
  const students = useSelector(selectFilteredStudents)
  const allStudents = useSelector((state) => state.students.records)
  const filters = useSelector((state) => state.filters)
  const attendance = useSelector((state) => state.attendance.records)
  const threshold = useSelector((state) => state.attendance.threshold)
  const [tab, setTab] = useState('students')
  const [form, setForm] = useState({ id: '', name: '', department: 'Computer Science', semester: '4', section: 'A', email: '' })
  const [editing, setEditing] = useState(false)
  const [marks, setMarks] = useState({})

  const classStudents = allStudents.filter((student) => (filters.semester === 'All' || student.semester === filters.semester) && (filters.section === 'All' || student.section === filters.section))
  const setMark = (studentId, status) => setMarks((current) => ({ ...current, [studentId]: status }))
  const save = () => { const entries = classStudents.map((student) => ({ studentId: student.id, subject: filters.subject, date: filters.date, status: marks[student.id] || 'P' })); dispatch(attendanceActions.saveAttendance({ entries })) }

  const submitStudent = (event) => { event.preventDefault(); if (!form.id || !form.name) return; if (editing) dispatch(studentActions.updateStudent(form)); else dispatch(studentActions.addStudent(form)); setForm({ id: '', name: '', department: 'Computer Science', semester: '4', section: 'A', email: '' }); setEditing(false) }
  const editStudent = (student) => { setForm(student); setEditing(true); setTab('students') }

  const percentageFor = (studentId) => { const records = attendance.filter((record) => record.studentId === studentId); return records.length ? Math.round(records.filter((record) => record.status === 'P').length / records.length * 100) : 100 }
  const reportRows = attendance.filter((record) => (filters.reportStudent === 'All' || record.studentId === filters.reportStudent) && (filters.reportSubject === 'All' || record.subject === filters.reportSubject) && (!filters.dateFrom || record.date >= filters.dateFrom) && (!filters.dateTo || record.date <= filters.dateTo))
  const chartData = ['P', 'A', 'PL', 'E'].map((status) => ({ status, count: reportRows.filter((record) => record.status === status).length }))
  const exportCsv = () => { const csv = ['Student ID,Name,Subject,Date,Status', ...reportRows.map((record) => { const student = allStudents.find((item) => item.id === record.studentId); return [record.studentId, student?.name || '', record.subject, record.date, record.status].join(',') })].join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const link = document.createElement('a'); link.href = url; link.download = 'attendance-report.csv'; link.click(); URL.revokeObjectURL(url) }

  const counts = ['P', 'A', 'PL', 'E'].reduce((result, status) => ({ ...result, [status]: attendance.filter((record) => record.date === filters.date && record.subject === filters.subject && record.status === status).length }), {})

  return <div className="assignment-app attendance-app">
    <header className="redux-header"><div><span className="app-kicker">ASSIGNMENT 13 / RTK + ATTENDANCE</span><h1>Attendance desk</h1></div><button className="secondary-button" onClick={exportCsv}>Export CSV</button></header>
    <nav className="attendance-tabs">{['students', 'attendance', 'reports'].map((name) => <button className={tab === name ? 'active' : ''} key={name} onClick={() => setTab(name)}>{name[0].toUpperCase() + name.slice(1)}</button>)}</nav>

    {tab === 'students' && <div className="attendance-layout"><main><div className="attendance-controls"><label>Search<input value={filters.search} onChange={(event) => dispatch(filterActions.setFilter({ key: 'search', value: event.target.value }))} placeholder="ID or name" /></label><label>Department<select value={filters.department} onChange={(event) => dispatch(filterActions.setFilter({ key: 'department', value: event.target.value }))}><option>All</option><option>Computer Science</option><option>Electronics</option></select></label><label>Semester<select value={filters.semester} onChange={(event) => dispatch(filterActions.setFilter({ key: 'semester', value: event.target.value }))}><option>All</option><option>4</option><option>6</option></select></label><label>Section<select value={filters.section} onChange={(event) => dispatch(filterActions.setFilter({ key: 'section', value: event.target.value }))}><option>All</option><option>A</option><option>B</option></select></label></div><div className="student-table"><div className="student-table-head"><span>Student</span><span>Department</span><span>Semester</span><span>Actions</span></div>{students.map((student) => <div className="student-row" key={student.id}><div><strong>{student.name}</strong><small>{student.id}</small></div><span>{student.department}</span><span>{student.semester} / {student.section}</span><div><button className="text-button" onClick={() => editStudent(student)}>Edit</button><button className="text-button" onClick={() => dispatch(studentActions.deleteStudent(student.id))}>Delete</button></div></div>)}</div></main>
    <aside><form className="student-form" onSubmit={submitStudent}><h2>{editing ? 'Edit student' : 'Add student'}</h2><label>ID<input value={form.id} disabled={editing} onChange={(event) => setForm({ ...form, id: event.target.value })} /></label><label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label>Department<select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}><option>Computer Science</option><option>Electronics</option></select></label><div className="form-row"><label>Semester<input value={form.semester} onChange={(event) => setForm({ ...form, semester: event.target.value })} /></label><label>Section<input value={form.section} onChange={(event) => setForm({ ...form, section: event.target.value })} /></label></div><label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><button className="primary-button" type="submit">{editing ? 'Save changes' : 'Add student'}</button>{editing && <button type="button" className="secondary-button" onClick={() => { setEditing(false); setForm({ id: '', name: '', department: 'Computer Science', semester: '4', section: 'A', email: '' }) }}>Cancel</button>}</form></aside></div>}

    {tab === 'attendance' && <><div className="attendance-controls"><label>Date<input type="date" value={filters.date} onChange={(event) => dispatch(filterActions.setFilter({ key: 'date', value: event.target.value }))} /></label><label>Subject<select value={filters.subject} onChange={(event) => dispatch(filterActions.setFilter({ key: 'subject', value: event.target.value }))}><option>Mathematics</option><option>Data Structures</option><option>Digital Systems</option></select></label><label>Semester<select value={filters.semester} onChange={(event) => dispatch(filterActions.setFilter({ key: 'semester', value: event.target.value }))}><option>All</option><option>4</option><option>6</option></select></label><label>Section<select value={filters.section} onChange={(event) => dispatch(filterActions.setFilter({ key: 'section', value: event.target.value }))}><option>All</option><option>A</option><option>B</option></select></label></div><div className="attendance-metrics"><article><span>Total</span><strong>{classStudents.length}</strong></article><article><span>Present</span><strong>{counts.P}</strong></article><article><span>Absent</span><strong>{counts.A}</strong></article><article><span>Internship / Engagement</span><strong>{counts.PL + counts.E}</strong></article></div><div className="attendance-table"><div className="attendance-table-head"><span>Student</span><span>Status</span><span>Percentage</span></div>{classStudents.map((student) => <div className="attendance-row" key={student.id}><div><strong>{student.name}</strong><small>{student.id}</small></div><div className="status-buttons">{['P', 'A', 'PL', 'E'].map((status) => <button className={(marks[student.id] || 'P') === status ? 'active' : ''} key={status} onClick={() => setMark(student.id, status)}>{status}</button>)}</div><strong>{percentageFor(student.id)}%</strong></div>)}</div><button className="primary-button" onClick={save}>Save attendance</button></>}

    {tab === 'reports' && <><div className="attendance-controls"><label>Student<select value={filters.reportStudent} onChange={(event) => dispatch(filterActions.setFilter({ key: 'reportStudent', value: event.target.value }))}><option>All</option>{allStudents.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label><label>Subject<select value={filters.reportSubject} onChange={(event) => dispatch(filterActions.setFilter({ key: 'reportSubject', value: event.target.value }))}><option>All</option><option>Mathematics</option><option>Data Structures</option><option>Digital Systems</option></select></label><label>From<input type="date" value={filters.dateFrom} onChange={(event) => dispatch(filterActions.setFilter({ key: 'dateFrom', value: event.target.value }))} /></label><label>To<input type="date" value={filters.dateTo} onChange={(event) => dispatch(filterActions.setFilter({ key: 'dateTo', value: event.target.value }))} /></label><label>Threshold<input type="number" value={threshold} onChange={(event) => dispatch(attendanceActions.setThreshold(event.target.value))} /></label></div><div className="report-grid"><section className="report-panel"><h2>Attendance distribution</h2><div className="chart-box"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="status" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#3578c7" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></section><section className="report-panel"><h2>Low attendance</h2>{allStudents.filter((student) => percentageFor(student.id) < threshold).map((student) => <div className="risk-row" key={student.id}><span>{student.name}</span><strong>{percentageFor(student.id)}%</strong></div>)}{allStudents.every((student) => percentageFor(student.id) >= threshold) && <div className="empty-message">No student is below the threshold.</div>}</section></div></>}
  </div>
}
