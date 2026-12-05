import { configureStore, createAsyncThunk, createEntityAdapter, createSlice, createSelector } from '@reduxjs/toolkit'

const safeJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

const fallbackProducts = [
  { id: 101, title: 'Classic Running Shoes', price: 89.99, category: 'mens clothing', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80', description: 'Lightweight everyday trainers with cushioned support.' },
  { id: 102, title: 'Everyday Backpack', price: 54.5, category: 'bags', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80', description: 'A durable daily carry with organized storage.' },
  { id: 103, title: 'Minimalist Watch', price: 129, category: 'accessories', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', description: 'A clean, understated watch for work and weekends.' },
  { id: 104, title: 'Wireless Headphones', price: 159.95, category: 'electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', description: 'Balanced sound, comfortable fit, and long battery life.' },
]

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (_, { rejectWithValue }) => {
  try {
    const response = await fetch('https://fakestoreapi.com/products')
    if (!response.ok) throw new Error('Could not reach the product catalog')
    return await response.json()
  } catch (error) {
    return rejectWithValue(error.message)
  }
})

const productsAdapter = createEntityAdapter()
const productsSlice = createSlice({
  name: 'products',
  initialState: productsAdapter.getInitialState({ status: 'idle', error: null }),
  reducers: {},
  extraReducers: (builder) => builder
    .addCase(fetchProducts.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(fetchProducts.fulfilled, (state, action) => {
      state.status = 'succeeded'
      productsAdapter.setAll(state, action.payload)
    })
    .addCase(fetchProducts.rejected, (state, action) => {
      state.status = 'failed'
      state.error = action.payload || 'Unable to load products'
      if (state.ids.length === 0) productsAdapter.setAll(state, fallbackProducts)
    }),
})

const cartSlice = createSlice({
  name: 'cart',
  initialState: safeJson('assignment12-cart', []),
  reducers: {
    addToCart: (state, action) => {
      const item = state.find((entry) => entry.id === action.payload.id)
      if (item) item.quantity += 1
      else state.push({ ...action.payload, quantity: 1 })
    },
    updateQuantity: (state, action) => {
      const item = state.find((entry) => entry.id === action.payload.id)
      if (item) item.quantity = Math.max(1, action.payload.quantity)
    },
    removeFromCart: (state, action) => state.filter((entry) => entry.id !== action.payload),
    clearCart: () => [],
  },
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: safeJson('assignment12-session', null), status: 'idle' },
  reducers: {
    login: (state, action) => { state.user = { name: action.payload.name || 'Student', email: action.payload.email }; state.status = 'authenticated' },
    logout: (state) => { state.user = null; state.status = 'idle' },
  },
})

const ordersSlice = createSlice({
  name: 'orders',
  initialState: safeJson('assignment12-orders', []),
  reducers: {
    placeOrder: (state, action) => { state.unshift(action.payload) },
  },
})

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: safeJson('assignment12-preferences', { category: 'All', sort: 'featured', search: '' }),
  reducers: {
    setPreference: (state, action) => { state[action.payload.key] = action.payload.value },
  },
})

const seedStudents = [
  { id: 'CS101', name: 'Aarav Shah', department: 'Computer Science', semester: '4', section: 'A', email: 'aarav@example.com' },
  { id: 'CS102', name: 'Maya Iyer', department: 'Computer Science', semester: '4', section: 'A', email: 'maya@example.com' },
  { id: 'CS103', name: 'Leo Martin', department: 'Computer Science', semester: '4', section: 'A', email: 'leo@example.com' },
  { id: 'EC101', name: 'Priya Nair', department: 'Electronics', semester: '4', section: 'B', email: 'priya@example.com' },
]

const studentsSlice = createSlice({
  name: 'students',
  initialState: { records: safeJson('assignment13-students', seedStudents), status: 'idle', error: null },
  reducers: {
    addStudent: (state, action) => { state.records.push(action.payload) },
    updateStudent: (state, action) => { const index = state.records.findIndex((item) => item.id === action.payload.id); if (index >= 0) state.records[index] = action.payload },
    deleteStudent: (state, action) => { state.records = state.records.filter((item) => item.id !== action.payload) },
  },
})

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: { records: safeJson('assignment13-attendance', []), status: 'idle', error: null, threshold: 45 },
  reducers: {
    saveAttendance: (state, action) => {
      action.payload.entries.forEach((entry) => {
        const key = `${entry.studentId}|${entry.subject}|${entry.date}`
        const index = state.records.findIndex((record) => `${record.studentId}|${record.subject}|${record.date}` === key)
        if (index >= 0) state.records[index] = entry
        else state.records.push(entry)
      })
      state.status = 'saved'
    },
    setThreshold: (state, action) => { state.threshold = Number(action.payload) },
  },
})

const filtersSlice = createSlice({
  name: 'filters',
  initialState: { search: '', department: 'All', semester: 'All', section: 'All', subject: 'Mathematics', date: new Date().toISOString().slice(0, 10), reportStudent: 'All', reportSubject: 'All', dateFrom: '', dateTo: '' },
  reducers: { setFilter: (state, action) => { state[action.payload.key] = action.payload.value } },
})

export const productsSelectors = productsAdapter.getSelectors((state) => state.products)
export const selectCart = (state) => state.cart
export const selectCartTotals = createSelector([selectCart], (cart) => {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = subtotal >= 200 ? subtotal * 0.1 : 0
  const tax = (subtotal - discount) * 0.08
  return { subtotal, discount, tax, total: subtotal - discount + tax }
})
export const selectFilteredStudents = createSelector([(state) => state.students.records, (state) => state.filters], (students, filters) => students.filter((student) => (filters.department === 'All' || student.department === filters.department) && (filters.semester === 'All' || student.semester === filters.semester) && (filters.section === 'All' || student.section === filters.section) && (!filters.search || `${student.id} ${student.name}`.toLowerCase().includes(filters.search.toLowerCase()))))

const actionLogger = () => (next) => (action) => {
  if (action.type && !action.type.includes('/fulfilled') && !action.type.includes('/pending')) console.info('[Redux action]', action.type)
  return next(action)
}

export const store = configureStore({
  reducer: {
    products: productsSlice.reducer,
    cart: cartSlice.reducer,
    auth: authSlice.reducer,
    orders: ordersSlice.reducer,
    preferences: preferencesSlice.reducer,
    students: studentsSlice.reducer,
    attendance: attendanceSlice.reducer,
    filters: filtersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: true }).concat(actionLogger),
})

store.subscribe(() => {
  const state = store.getState()
  localStorage.setItem('assignment12-cart', JSON.stringify(state.cart))
  localStorage.setItem('assignment12-orders', JSON.stringify(state.orders))
  localStorage.setItem('assignment12-preferences', JSON.stringify(state.preferences))
  localStorage.setItem('assignment12-session', JSON.stringify(state.auth.user))
  localStorage.setItem('assignment13-students', JSON.stringify(state.students.records))
  localStorage.setItem('assignment13-attendance', JSON.stringify(state.attendance.records))
})

export const cartActions = cartSlice.actions
export const authActions = authSlice.actions
export const orderActions = ordersSlice.actions
export const preferenceActions = preferencesSlice.actions
export const studentActions = studentsSlice.actions
export const attendanceActions = attendanceSlice.actions
export const filterActions = filtersSlice.actions
