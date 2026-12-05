import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'

const CartContext = createContext(null)
const products = [
  { id: 1, name: 'Canvas tote', category: 'Everyday', price: 18, color: '#d9e8f7' },
  { id: 2, name: 'Ceramic mug', category: 'Home', price: 24, color: '#f5e4d4' },
  { id: 3, name: 'Desk notebook', category: 'Stationery', price: 12, color: '#e4e6f4' },
  { id: 4, name: 'Water bottle', category: 'Everyday', price: 32, color: '#d9eee7' },
]

function cartReducer(cart, action) {
  if (action.type === 'add') {
    const found = cart.find((item) => item.id === action.product.id)
    return found ? cart.map((item) => item.id === action.product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...cart, { ...action.product, quantity: 1 }]
  }
  if (action.type === 'quantity') return cart.map((item) => item.id === action.id ? { ...item, quantity: Math.max(1, Number(action.quantity) || 1) } : item)
  if (action.type === 'remove') return cart.filter((item) => item.id !== action.id)
  return cart
}

function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, [])
  const [coupon, setCoupon] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const discount = coupon === 'SAVE10' ? subtotal * 0.1 : 0
  const taxable = subtotal - discount
  const gst = taxable * 0.18
  const value = { cart, dispatch, coupon, couponInput, setCoupon, setCouponInput, subtotal, discount, gst, total: taxable + gst }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

function ProductCatalog() {
  const { dispatch } = useContext(CartContext)
  return <div className="product-grid">{products.map((product) => <article className="product-card" key={product.id}><div className="product-art" style={{ '--product-color': product.color }}><span>{product.name.slice(0, 1)}</span></div><div className="product-details"><span>{product.category}</span><h3>{product.name}</h3><div><strong>${product.price.toFixed(2)}</strong><button className="small-primary" type="button" onClick={() => dispatch({ type: 'add', product })}>Add to cart</button></div></div></article>)}</div>
}

function CartSummary() {
  const { cart, dispatch, coupon, couponInput, setCoupon, setCouponInput, subtotal, discount, gst, total } = useContext(CartContext)
  function applyCoupon() { setCoupon(couponInput.trim().toUpperCase() === 'SAVE10' ? 'SAVE10' : '') }
  return <aside className="cart-summary"><div className="panel-heading"><h2>Your cart</h2><span>{cart.reduce((count, item) => count + item.quantity, 0)} items</span></div>{cart.length === 0 ? <p className="empty-message">Your cart is waiting for its first item.</p> : <div className="cart-items">{cart.map((item) => <div className="cart-item" key={item.id}><div><strong>{item.name}</strong><span>${item.price.toFixed(2)} each</span></div><label>Qty<input aria-label={`Quantity of ${item.name}`} min="1" type="number" value={item.quantity} onChange={(event) => dispatch({ type: 'quantity', id: item.id, quantity: event.target.value })} /></label><button aria-label={`Remove ${item.name}`} className="remove-button" type="button" onClick={() => dispatch({ type: 'remove', id: item.id })}>×</button></div>)}</div>}<form className="coupon-form" onSubmit={(event) => { event.preventDefault(); applyCoupon() }}><input aria-label="Coupon code" placeholder="Coupon code" value={couponInput} onChange={(event) => setCouponInput(event.target.value)} /><button type="submit">Apply</button></form>{coupon && <p className="success-message">SAVE10 applied · 10% off</p>}{couponInput && !coupon && couponInput.length >= 6 && <p className="inline-error">Try SAVE10 for 10% off.</p>}<dl className="cart-totals"><div><dt>Subtotal</dt><dd>${subtotal.toFixed(2)}</dd></div>{discount > 0 && <div><dt>Discount</dt><dd>−${discount.toFixed(2)}</dd></div>}<div><dt>GST · 18%</dt><dd>${gst.toFixed(2)}</dd></div><div className="cart-grand-total"><dt>Total</dt><dd>${total.toFixed(2)}</dd></div></dl></aside>
}

export function ShoppingCartApp() {
  return <CartProvider><div className="assignment-app shop-app"><header className="app-local-header"><div><span className="app-kicker">FIELD NOTES / SHOP</span><h1>Small Goods</h1></div><span className="shop-tagline">Useful things, made to last.</span></header><div className="shop-layout"><section><div className="panel-heading"><h2>Shop the collection</h2><span>4 products</span></div><ProductCatalog /></section><CartSummary /></div></div></CartProvider>
}

const seedTasks = [
  { id: 1, title: 'Review research notes', description: 'Collect the key sources for the term project.', priority: 'High', category: 'Academic', raised: '2026-12-05T09:30', due: '2026-12-12', status: 'Pending' },
  { id: 2, title: 'Plan weekly groceries', description: 'Make a shopping list and check the pantry.', priority: 'Low', category: 'Personal', raised: '2026-12-05T10:15', due: '2026-12-08', status: 'Raised' },
  { id: 3, title: 'Submit lab reflection', description: 'Write a short reflection on the latest lab.', priority: 'Medium', category: 'Academic', raised: '2026-12-03T14:00', due: '2026-12-06', status: 'Closed' },
]

function TaskNavigation() {
  return <nav className="task-navigation"><Link to=".">Overview</Link><Link to="tasks">Tasks</Link><Link to="add">Add task</Link><Link to="completed">Completed</Link></nav>
}

function TaskRows({ tasks }) {
  const { assignmentId } = useParams()
  const navigate = useNavigate()
  return tasks.length ? <div className="task-table">{tasks.map((task) => <button className="task-row" key={task.id} type="button" onClick={() => navigate(`/assignments/${assignmentId}/tasks/${task.id}`)}><span className="task-status-dot" data-status={task.status} /><span className="task-name"><strong>{task.title}</strong><small>{task.category} · Due {task.due}</small></span><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><span className="task-status">{task.status}</span><span aria-hidden="true">↗</span></button>)}</div> : <div className="empty-message">No tasks here yet.</div>
}

function TaskOverview({ tasks, completedOnly = false }) {
  const [filter, setFilter] = useState('All')
  const shown = tasks.filter((task) => (completedOnly ? task.status === 'Closed' : task.status !== 'Closed') && (filter === 'All' || task.status === filter))
  return <section className="task-page"><div className="task-page-heading"><div><span className="app-kicker">YOUR WORK</span><h2>{completedOnly ? 'Completed tasks' : 'Task overview'}</h2></div>{!completedOnly && <Link className="primary-button link-button" to="add">+ Add task</Link>}</div><div className="task-metrics"><div><span>Open</span><strong>{tasks.filter((task) => task.status !== 'Closed').length}</strong></div><div><span>High priority</span><strong>{tasks.filter((task) => task.priority === 'High' && task.status !== 'Closed').length}</strong></div><div><span>Completed</span><strong>{tasks.filter((task) => task.status === 'Closed').length}</strong></div></div><div className="task-list-heading"><h3>{completedOnly ? 'Finished' : 'Tasks'}</h3>{!completedOnly && <select aria-label="Filter tasks by status" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option><option>Raised</option><option>Pending</option></select>}</div><TaskRows tasks={shown} /></section>
}

function TaskEditor({ tasks, setTasks, isEdit = false }) {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const existing = isEdit ? tasks.find((task) => task.id === Number(taskId)) : null
  const [form, setForm] = useState(existing || { title: '', description: '', priority: 'Medium', category: 'Academic', due: '2026-08-28', status: 'Raised' })
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })) }
  function save(event) {
    event.preventDefault()
    if (isEdit) setTasks((current) => current.map((task) => task.id === Number(taskId) ? { ...task, ...form } : task))
    else setTasks((current) => [...current, { ...form, id: Date.now(), raised: new Date().toISOString().slice(0, 16) }])
    navigate(isEdit ? `/assignments/6/tasks/${taskId}` : '/assignments/6/tasks')
  }
  if (isEdit && !existing) return <p className="empty-message">Task not found.</p>
  return <section className="task-form-panel"><div className="panel-heading"><h2>{isEdit ? 'Update task' : 'Add a task'}</h2><span>Due date defaults to 28 Aug 2026</span></div><form className="task-form" onSubmit={save}><label className="field-wide">Task header<input required value={form.title} onChange={(event) => update('title', event.target.value)} /></label><label className="field-wide">Description<textarea required rows="3" value={form.description} onChange={(event) => update('description', event.target.value)} /></label><label>Priority<select value={form.priority} onChange={(event) => update('priority', event.target.value)}><option>High</option><option>Medium</option><option>Low</option></select></label><label>Category<select value={form.category} onChange={(event) => update('category', event.target.value)}><option>Academic</option><option>Personal</option></select></label><label>Due date<input type="date" value={form.due} onChange={(event) => update('due', event.target.value)} /></label>{isEdit && <label>Status<select value={form.status} onChange={(event) => update('status', event.target.value)}><option>Raised</option><option>Pending</option><option>Closed</option></select></label>}<div className="form-actions field-wide"><button className="primary-button">Save task</button><button className="text-button" type="button" onClick={() => navigate(-1)}>Cancel</button></div></form></section>
}

function TaskDetail({ tasks, setTasks }) {
  const { taskId, assignmentId } = useParams()
  const navigate = useNavigate()
  const task = tasks.find((item) => item.id === Number(taskId))
  if (!task) return <p className="empty-message">Task not found.</p>
  return <section className="task-detail"><Link className="back-link" to={`/assignments/${assignmentId}/tasks`}>← Back to tasks</Link><span className="app-kicker">TASK / {String(task.id).padStart(3, '0')}</span><h2>{task.title}</h2><p>{task.description}</p><div className="task-detail-meta"><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span><span>{task.category}</span><span>Due {task.due}</span><span>{task.status}</span></div><div className="form-actions"><Link className="primary-button link-button" to={`/assignments/${assignmentId}/tasks/${task.id}/edit`}>Edit task</Link>{task.status !== 'Closed' && <button className="secondary-button" type="button" onClick={() => setTasks((current) => current.map((item) => item.id === task.id ? { ...item, status: 'Closed' } : item))}>Mark complete</button>}<button className="danger-button" type="button" onClick={() => { setTasks((current) => current.filter((item) => item.id !== task.id)); navigate(`/assignments/${assignmentId}/tasks`) }}>Delete</button></div></section>
}

function TaskLayout({ tasks, setTasks, hasAccess, setHasAccess }) {
  return <div className="task-app"><header className="app-local-header"><div><span className="app-kicker">ASSIGNMENT 06 / ROUTED WORKSPACE</span><h1>Task manager</h1></div><span className="task-date">{new Date().toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</span></header><TaskNavigation />{hasAccess ? <Routes><Route index element={<TaskOverview tasks={tasks} setTasks={setTasks} />} /><Route path="tasks" element={<TaskOverview tasks={tasks} setTasks={setTasks} />} /><Route path="tasks/:taskId" element={<TaskDetail tasks={tasks} setTasks={setTasks} />} /><Route path="tasks/:taskId/edit" element={<TaskEditor tasks={tasks} setTasks={setTasks} isEdit />} /><Route path="add" element={<TaskEditor tasks={tasks} setTasks={setTasks} />} /><Route path="completed" element={<TaskOverview tasks={tasks} setTasks={setTasks} completedOnly />} /><Route path="*" element={<TaskOverview tasks={tasks} setTasks={setTasks} />} /></Routes> : <section className="task-gate"><span className="auth-lock" aria-hidden="true">⌑</span><h2>Protected workspace</h2><p>Unlock this demo route to open your task dashboard.</p><button className="primary-button" type="button" onClick={() => { sessionStorage.setItem('task-manager-access', 'true'); setHasAccess(true) }}>Unlock demo workspace</button></section>}</div>
}

export function TaskManagerApp() {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('assignment-task-list')) || seedTasks } catch { return seedTasks }
  })
  const [hasAccess, setHasAccess] = useState(() => sessionStorage.getItem('task-manager-access') === 'true')
  useEffect(() => { localStorage.setItem('assignment-task-list', JSON.stringify(tasks)) }, [tasks])
  return <TaskLayout tasks={tasks} setTasks={setTasks} hasAccess={hasAccess} setHasAccess={setHasAccess} />
}

function PasswordStrength({ password }) {
  const score = [password.length >= 8, /[A-Z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length
  const labels = ['Enter a password', 'Weak', 'Fair', 'Good', 'Strong']
  return <div className="password-meter"><span className={`strength-fill strength-${score}`} /><small>{labels[password ? score : 0]}</small></div>
}

export function AuthenticationApp() {
  const [username, setUsername] = useState(() => localStorage.getItem('assignment-auth-user') || '')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(Boolean(localStorage.getItem('assignment-auth-token')))
  const [authenticated, setAuthenticated] = useState(Boolean(localStorage.getItem('assignment-auth-token')))
  const [error, setError] = useState('')
  function login(event) {
    event.preventDefault()
    if (!username.trim() || !password) { setError('Username and password are required.'); return }
    const token = `demo.${btoa(`${username}:${Date.now()}`)}`
    if (remember) { localStorage.setItem('assignment-auth-user', username); localStorage.setItem('assignment-auth-token', token) }
    else { sessionStorage.setItem('assignment-auth-token', token); localStorage.removeItem('assignment-auth-token') }
    setError('')
    setAuthenticated(true)
  }
  function logout() {
    localStorage.removeItem('assignment-auth-token')
    sessionStorage.removeItem('assignment-auth-token')
    setAuthenticated(false)
    setPassword('')
  }
  const activeToken = localStorage.getItem('assignment-auth-token') || sessionStorage.getItem('assignment-auth-token')
  const protectedAccess = authenticated && activeToken
  return <div className="assignment-app auth-app">{protectedAccess ? <><header className="app-local-header"><div><span className="app-kicker">PROTECTED / DASHBOARD</span><h1>Welcome, {username}</h1></div><button className="secondary-button" type="button" onClick={logout}>Log out</button></header><section className="auth-dashboard"><span className="auth-lock" aria-hidden="true">✓</span><h2>You’re signed in</h2><p>This protected dashboard is available for this session.</p><div className="task-metrics"><div><span>Session</span><strong>Active</strong></div><div><span>Remember me</span><strong>{remember ? 'On' : 'Off'}</strong></div><div><span>Token</span><strong>Simulated JWT</strong></div></div><p className="auth-disclaimer">Demo authentication only. Do not use real passwords.</p></section></> : <section className="auth-login"><div className="auth-logo">S</div><span className="app-kicker">ASSIGNMENT 07 / SECURE ENTRY</span><h1>Sign in</h1><p>Sign in to open your protected dashboard.</p><form onSubmit={login}><label>Username<input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} /></label><label>Password<input autoComplete="current-password" required type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><PasswordStrength password={password} /><label className="remember-field"><input checked={remember} type="checkbox" onChange={(event) => setRemember(event.target.checked)} />Remember me</label>{error && <p className="inline-error" role="alert">{error}</p>}<button className="primary-button" type="submit">Sign in</button></form><p className="auth-disclaimer">Demo authentication only. Do not enter a real password.</p></section>}</div>
}
