import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const expenseCategories = [
  "Food",
  "Transport",
  "Housing",
  "Shopping",
  "Health",
  "Other",
];
const categoryColors = [
  "#2472c8",
  "#42a58c",
  "#ec9d57",
  "#7668b2",
  "#d46973",
  "#91a0b2",
];
const seedTransactions = [
  {
    id: 1,
    title: "Monthly salary",
    amount: 3200,
    type: "Income",
    category: "Income",
    date: "2026-12-01",
  },
  {
    id: 2,
    title: "Groceries",
    amount: 84.2,
    type: "Expense",
    category: "Food",
    date: "2026-12-02",
  },
  {
    id: 3,
    title: "Train pass",
    amount: 42,
    type: "Expense",
    category: "Transport",
    date: "2026-12-03",
  },
  {
    id: 4,
    title: "Apartment rent",
    amount: 950,
    type: "Expense",
    category: "Housing",
    date: "2026-12-04",
  },
  {
    id: 5,
    title: "Freelance project",
    amount: 420,
    type: "Income",
    category: "Income",
    date: "2026-12-05",
  },
  {
    id: 6,
    title: "New headphones",
    amount: 79.99,
    type: "Expense",
    category: "Shopping",
    date: "2026-12-05",
  },
];

function useStoredTransactions() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("expense-transactions")) ||
        seedTransactions
      );
    } catch {
      return seedTransactions;
    }
  });
  useEffect(() => {
    localStorage.setItem("expense-transactions", JSON.stringify(transactions));
  }, [transactions]);
  return [transactions, setTransactions];
}

function ExpenseCharts({ transactions }) {
  const expenseByCategory = expenseCategories
    .map((category) => ({
      category,
      amount: transactions
        .filter((item) => item.type === "Expense" && item.category === category)
        .reduce((sum, item) => sum + item.amount, 0),
    }))
    .filter((item) => item.amount > 0);
  const incomeExpense = [
    {
      name: "Income",
      amount: transactions
        .filter((item) => item.type === "Income")
        .reduce((sum, item) => sum + item.amount, 0),
    },
    {
      name: "Expenses",
      amount: transactions
        .filter((item) => item.type === "Expense")
        .reduce((sum, item) => sum + item.amount, 0),
    },
  ];
  const expensesByDay = Object.values(
    transactions
      .filter((item) => item.type === "Expense")
      .reduce((days, item) => {
        days[item.date] = days[item.date] || {
          date: item.date.slice(5),
          amount: 0,
        };
        days[item.date].amount += item.amount;
        return days;
      }, {}),
  ).sort((first, second) => first.date.localeCompare(second.date));
  return (
    <div className="expense-charts">
      <section className="chart-panel">
        <div className="panel-heading">
          <h2>Spending by category</h2>
          <span>This month</span>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={expenseByCategory}
                dataKey="amount"
                nameKey="category"
                innerRadius={55}
                outerRadius={83}
                paddingAngle={3}
              >
                {expenseByCategory.map((entry, index) => (
                  <Cell
                    key={entry.category}
                    fill={categoryColors[index % categoryColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
              <Legend verticalAlign="bottom" height={28} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="chart-panel">
        <div className="panel-heading">
          <h2>Income vs expenses</h2>
          <span>Monthly total</span>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={incomeExpense}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {incomeExpense.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.name === "Income" ? "#3d9b84" : "#3475c5"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="chart-panel trend-panel">
        <div className="panel-heading">
          <h2>Daily spending</h2>
          <span>Expense trend</span>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={expensesByDay}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#2e71c1"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

export function ExpenseTrackerApp() {
  const [transactions, setTransactions] = useStoredTransactions();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [type, setType] = useState("All types");
  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "Expense",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
  });
  const monthKey = new Date().toISOString().slice(0, 7);
  const monthTransactions = transactions.filter((item) =>
    item.date.startsWith(monthKey),
  );
  const income = monthTransactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = monthTransactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const filtered = transactions.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) &&
      (category === "All categories" || item.category === category) &&
      (type === "All types" || item.type === type),
  );
  function addTransaction(event) {
    event.preventDefault();
    setTransactions((current) => [
      {
        ...form,
        id: Date.now(),
        amount: Number(form.amount),
        category: form.type === "Income" ? "Income" : form.category,
      },
      ...current,
    ]);
    setForm((current) => ({ ...current, title: "", amount: "" }));
  }
  function exportCsv() {
    const rows = [
      ["Title", "Type", "Category", "Amount", "Date"],
      ...filtered.map((item) => [
        item.title,
        item.type,
        item.category,
        item.amount.toFixed(2),
        item.date,
      ]),
    ];
    const blob = new Blob(
      [
        rows
          .map((row) =>
            row
              .map((field) => `"${String(field).replaceAll('"', '""')}"`)
              .join(","),
          )
          .join("\n"),
      ],
      { type: "text/csv" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="assignment-app expense-app">
      <header className="app-local-header">
        <div>
          <span className="app-kicker">PERSONAL FINANCE / 2026</span>
          <h1>Expense tracker</h1>
        </div>
        <button className="secondary-button" type="button" onClick={exportCsv}>
          ↓ Export CSV
        </button>
      </header>
      <div className="expense-summary">
        <div>
          <span>Income this month</span>
          <strong className="income-value">${income.toFixed(2)}</strong>
        </div>
        <div>
          <span>Expenses this month</span>
          <strong>${expenses.toFixed(2)}</strong>
        </div>
        <div>
          <span>Net balance</span>
          <strong
            className={
              income - expenses >= 0 ? "income-value" : "expense-value"
            }
          >
            ${(income - expenses).toFixed(2)}
          </strong>
        </div>
      </div>
      <ExpenseCharts transactions={monthTransactions} />
      <div className="expense-bottom">
        <section className="employee-panel">
          <div className="panel-heading">
            <h2>Add transaction</h2>
            <span>Saved in this browser</span>
          </div>
          <form className="expense-form" onSubmit={addTransaction}>
            <label>
              Description
              <input
                required
                placeholder="e.g. Coffee with Sam"
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Amount
              <input
                required
                min="0.01"
                step="0.01"
                type="number"
                value={form.amount}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    amount: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Type
              <select
                value={form.type}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    type: event.target.value,
                    category:
                      event.target.value === "Income" ? "Income" : "Food",
                  }))
                }
              >
                <option>Expense</option>
                <option>Income</option>
              </select>
            </label>
            {form.type === "Expense" && (
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                >
                  {expenseCategories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Date
              <input
                required
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    date: event.target.value,
                  }))
                }
              />
            </label>
            <button className="primary-button">Add transaction</button>
          </form>
        </section>
        <section className="employee-panel transaction-panel">
          <div className="panel-heading">
            <h2>Transactions</h2>
            <span>{filtered.length} entries</span>
          </div>
          <div className="directory-controls">
            <input
              aria-label="Search transactions"
              placeholder="Search transactions…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>All categories</option>
              {["Income", ...expenseCategories].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              aria-label="Filter by type"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option>All types</option>
              <option>Income</option>
              <option>Expense</option>
            </select>
          </div>
          <div className="transaction-list">
            {filtered.map((item) => (
              <article className="transaction-row" key={item.id}>
                <span
                  className={`transaction-type-mark ${item.type.toLowerCase()}`}
                >
                  {item.type === "Income" ? "↗" : "↘"}
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>
                    {item.category} · {item.date}
                  </span>
                </div>
                <strong
                  className={item.type === "Income" ? "income-value" : ""}
                >
                  {item.type === "Income" ? "+" : "−"}${item.amount.toFixed(2)}
                </strong>
                <button
                  className="remove-button"
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={() =>
                    setTransactions((current) =>
                      current.filter((entry) => entry.id !== item.id),
                    )
                  }
                >
                  ×
                </button>
              </article>
            ))}
            {filtered.length === 0 && (
              <p className="empty-message">
                No transactions match these filters.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const emptyBlog = { title: "", content: "", mediaUrl: "", mediaType: "Image" };
const api = axios.create({ baseURL: "http://localhost:3001" });

export function BlogApp() {
  const [blogs, setBlogs] = useState([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(emptyBlog);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const wordCount = form.content.trim()
    ? form.content.trim().split(/\s+/).length
    : 0;

  async function loadBlogs() {
    try {
      const response = await api.get("/blogs");
      setBlogs(response.data);
      setError("");
    } catch {
      setError(
        "Blog API is unavailable. Start the JSON Server with npm run dev:api.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBlogs();
  }, []);

  async function saveBlog(event) {
    event.preventDefault();
    if (wordCount > 1000) {
      setError("Blog content must be 1,000 words or fewer.");
      return;
    }
    try {
      if (editingId) await api.put(`/blogs/${editingId}`, form);
      else
        await api.post("/blogs", {
          ...form,
          createdAt: new Date().toISOString(),
        });
      setForm(emptyBlog);
      setEditingId(null);
      setSelected(null);
      setError("");
      setNotice(editingId ? "Blog updated." : "Blog published.");
      await loadBlogs();
    } catch {
      setError(
        "Could not save this post. Check that the JSON Server is running.",
      );
    }
  }

  async function deleteBlog(blogId) {
    try {
      await api.delete(`/blogs/${blogId}`);
      if (selected?.id === blogId) setSelected(null);
      setNotice("Blog deleted.");
      await loadBlogs();
    } catch {
      setError("Could not delete the post.");
    }
  }

  function editBlog(blog) {
    setForm({
      title: blog.title,
      content: blog.content,
      mediaUrl: blog.mediaUrl || "",
      mediaType: blog.mediaType || "Image",
    });
    setEditingId(blog.id);
    setSelected(null);
    setError("");
  }

  const visibleBlogs = useMemo(
    () =>
      blogs.filter((blog) =>
        `${blog.title} ${blog.content}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [blogs, query],
  );
  return (
    <div className="assignment-app blog-app">
      <header className="app-local-header">
        <div>
          <span className="app-kicker">FIELD JOURNAL / STORIES</span>
          <h1>Notes & stories</h1>
        </div>
        <span className="shop-tagline">A small corner of the internet.</span>
      </header>
      <div className="blog-layout">
        <section className="employee-panel blog-editor">
          <div className="panel-heading">
            <h2>{editingId ? "Edit post" : "Write a post"}</h2>
            <span>{wordCount} / 1,000 words</span>
          </div>
          <form onSubmit={saveBlog}>
            <label>
              Title
              <input
                required
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Content
              <textarea
                required
                rows="7"
                value={form.content}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    content: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Media URL (optional)
              <input
                type="url"
                placeholder="https://…"
                value={form.mediaUrl}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    mediaUrl: event.target.value,
                  }))
                }
              />
            </label>
            {form.mediaUrl && (
              <label>
                Media type
                <select
                  value={form.mediaType}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      mediaType: event.target.value,
                    }))
                  }
                >
                  <option>Image</option>
                  <option>Video</option>
                </select>
              </label>
            )}
            {error && (
              <p className="inline-error" role="alert">
                {error}
              </p>
            )}
            {notice && <p className="success-message">{notice}</p>}
            <button className="primary-button" disabled={wordCount > 1000}>
              {editingId ? "Save changes" : "Publish post"}
            </button>
            {editingId && (
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyBlog);
                }}
              >
                Cancel edit
              </button>
            )}
          </form>
        </section>
        <section className="blog-feed">
          <div className="panel-heading">
            <h2>Recent stories</h2>
            <span>{blogs.length} posts</span>
          </div>
          <input
            className="blog-search"
            aria-label="Search blogs"
            placeholder="Search posts…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {loading ? (
            <div className="loading-state">Loading blog posts…</div>
          ) : error && blogs.length === 0 ? (
            <p className="inline-error" role="alert">
              {error}
            </p>
          ) : visibleBlogs.length === 0 ? (
            <p className="empty-message">No blogs yet. Write the first post.</p>
          ) : (
            <div className="blog-list">
              {visibleBlogs.map((blog) => (
                <article className="blog-card" key={blog.id}>
                  {blog.mediaUrl && blog.mediaType === "Image" && (
                    <img className="blog-media" src={blog.mediaUrl} alt="" />
                  )}
                  {blog.mediaUrl && blog.mediaType === "Video" && (
                    <video
                      className="blog-media"
                      controls
                      src={blog.mediaUrl}
                    />
                  )}
                  {selected?.id === blog.id ? (
                    <>
                      <div className="blog-card-meta">
                        POST /{" "}
                        {blog.createdAt
                          ? new Date(blog.createdAt).toLocaleDateString()
                          : "No date"}
                      </div>
                      <h3>{blog.title}</h3>
                      <p className="blog-content">{blog.content}</p>
                      <div className="row-actions">
                        <button type="button" onClick={() => setSelected(null)}>
                          Close
                        </button>
                        <button type="button" onClick={() => editBlog(blog)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBlog(blog.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="blog-card-meta">
                        POST /{" "}
                        {blog.createdAt
                          ? new Date(blog.createdAt).toLocaleDateString()
                          : "No date"}
                      </div>
                      <h3>{blog.title}</h3>
                      <p>
                        {blog.content.slice(0, 160)}
                        {blog.content.length > 160 ? "…" : ""}
                      </p>
                      <div className="row-actions">
                        <button type="button" onClick={() => setSelected(blog)}>
                          Read post
                        </button>
                        <button type="button" onClick={() => editBlog(blog)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBlog(blog.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function MovieSearchApp() {
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem("omdb-api-key") || "",
  );
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [page, setPage] = useState(1);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("movie-favorites")) || [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("movie-favorites", JSON.stringify(favorites));
  }, [favorites]);

  async function searchMovies(event, nextPage = 1) {
    event?.preventDefault();
    const searchTerm = event ? query.trim() : activeQuery;
    if (!apiKey.trim()) {
      setError("Add your OMDb API key to search.");
      return;
    }
    if (!searchTerm) {
      setError("Enter a movie title to search.");
      return;
    }
    setActiveQuery(searchTerm);
    setPage(nextPage);
    setSelectedMovie(null);
    setLoading(true);
    setError("");
    setFavoritesOnly(false);
    localStorage.setItem("omdb-api-key", apiKey.trim());
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${encodeURIComponent(apiKey.trim())}&s=${encodeURIComponent(searchTerm)}&page=${nextPage}`,
      );
      const data = await response.json();
      if (data.Response === "False")
        throw new Error(data.Error || "No movies found.");
      setResults(data.Search || []);
      setTotal(Number(data.totalResults) || 0);
    } catch (requestError) {
      setResults([]);
      setError(requestError.message || "Movie search failed.");
    } finally {
      setLoading(false);
    }
  }

  async function showDetails(movie) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${encodeURIComponent(apiKey.trim())}&i=${encodeURIComponent(movie.imdbID)}&plot=full`,
      );
      const data = await response.json();
      if (data.Response === "False")
        throw new Error(data.Error || "Could not load movie details.");
      setSelectedMovie(data);
    } catch (requestError) {
      setError(requestError.message || "Could not load movie details.");
    } finally {
      setLoading(false);
    }
  }

  function toggleFavorite(movie) {
    setFavorites((current) =>
      current.some((item) => item.imdbID === movie.imdbID)
        ? current.filter((item) => item.imdbID !== movie.imdbID)
        : [
            ...current,
            {
              imdbID: movie.imdbID,
              Title: movie.Title,
              Year: movie.Year,
              Poster: movie.Poster,
            },
          ],
    );
  }
  const displayedMovies = favoritesOnly ? favorites : results;
  const totalPages = Math.ceil(total / 10);
  return (
    <div className="assignment-app movie-app">
      <header className="app-local-header">
        <div>
          <span className="app-kicker">CINEMA INDEX / OMDb</span>
          <h1>Find a film</h1>
        </div>
        <button
          className={`secondary-button${favoritesOnly ? " selected-filter" : ""}`}
          type="button"
          onClick={() => {
            setFavoritesOnly((current) => !current);
            setSelectedMovie(null);
            setError("");
          }}
        >
          ♡ Favorites ({favorites.length})
        </button>
      </header>
      <form
        className="movie-search"
        onSubmit={(event) => searchMovies(event, 1)}
      >
        <label>
          Movie title
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title…"
          />
        </label>
        <label>
          OMDb API key
          <input
            autoComplete="off"
            type="password"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder="Enter API key"
          />
        </label>
        <button className="primary-button">Search movies</button>
      </form>
      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
      {loading && <div className="loading-state">Searching the catalog…</div>}
      {selectedMovie && (
        <section className="movie-detail">
          <img
            src={
              selectedMovie.Poster !== "N/A"
                ? selectedMovie.Poster
                : "/movie-placeholder.svg"
            }
            alt={`${selectedMovie.Title} poster`}
          />
          <div>
            <button
              className="back-link-button"
              type="button"
              onClick={() => setSelectedMovie(null)}
            >
              ← Results
            </button>
            <span className="app-kicker">
              {selectedMovie.Year} / {selectedMovie.Runtime}
            </span>
            <h2>{selectedMovie.Title}</h2>
            <p>{selectedMovie.Plot}</p>
            <div className="movie-meta">
              <span>★ {selectedMovie.imdbRating} / 10</span>
              <span>{selectedMovie.Genre}</span>
              <span>{selectedMovie.Rated}</span>
            </div>
            <p>Director: {selectedMovie.Director}</p>
            <button
              className="secondary-button"
              type="button"
              onClick={() => toggleFavorite(selectedMovie)}
            >
              {favorites.some((item) => item.imdbID === selectedMovie.imdbID)
                ? "♥ Saved to favorites"
                : "♡ Add to favorites"}
            </button>
          </div>
        </section>
      )}
      {!selectedMovie && (
        <>
          <div className="movie-grid">
            {displayedMovies.map((movie) => (
              <article className="movie-card" key={movie.imdbID}>
                <button
                  className="movie-poster-button"
                  type="button"
                  onClick={() => showDetails(movie)}
                  aria-label={`View ${movie.Title} details`}
                >
                  <img
                    src={
                      movie.Poster !== "N/A"
                        ? movie.Poster
                        : "/movie-placeholder.svg"
                    }
                    alt={`${movie.Title} poster`}
                    loading="lazy"
                  />
                </button>
                <div className="movie-card-info">
                  <div>
                    <h3>{movie.Title}</h3>
                    <span>{movie.Year}</span>
                  </div>
                  <button
                    className="favorite-button"
                    type="button"
                    aria-label={`${favorites.some((item) => item.imdbID === movie.imdbID) ? "Remove" : "Add"} ${movie.Title} ${favorites.some((item) => item.imdbID === movie.imdbID) ? "from" : "to"} favorites`}
                    onClick={() => toggleFavorite(movie)}
                  >
                    {favorites.some((item) => item.imdbID === movie.imdbID)
                      ? "♥"
                      : "♡"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {favoritesOnly && favorites.length === 0 && (
            <p className="empty-message">No favorites saved yet.</p>
          )}
          {!favoritesOnly && totalPages > 1 && (
            <div className="pagination">
              <button
                className="secondary-button"
                disabled={page <= 1}
                onClick={() => searchMovies(null, page - 1)}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                className="secondary-button"
                disabled={page >= totalPages}
                onClick={() => searchMovies(null, page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
