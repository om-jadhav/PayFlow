import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./api";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Payroll from "./pages/Payroll";
import Audit from "./pages/Audit";
import "./styles.css";

function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  function toggle(e) {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const apply = () => { root.dataset.theme = localStorage.theme = next; setTheme(next); };
    root.style.setProperty("--x", e.clientX + "px");
    root.style.setProperty("--y", e.clientY + "px");
    if (document.startViewTransition) document.startViewTransition(apply); else apply();
  }
  return <button type="button" onClick={toggle}>{theme === "dark" ? "Light mode" : "Dark mode"}</button>;
}

function Login({ onLogin }) {
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault(); setError("");
    try { onLogin((await api("/auth/login", "POST", Object.fromEntries(new FormData(e.target)))).user); }
    catch (err) { setError(err.message); }
  }
  return <div className="login">
    <div className="brandside"><h1>PayFlow</h1><p>Salaries, approvals and payslips in one place.</p>
      <div className="slips" aria-hidden="true">{[0, 1, 2].map(i => <div className="slip" key={i}><i /><i /><i /><b>{["Draft", "Approved", "Paid"][i]}</b></div>)}</div>
    </div>
    <form onSubmit={submit}>
      <h2>Sign in</h2>
      <label>Email<input name="email" type="email" required autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary">Sign in</button>
      <ThemeButton />
    </form>
  </div>;
}

function App() {
  const [user, setUser] = useState(undefined), [tab, setTab] = useState(0);
  useEffect(() => {
    api("/auth/me").then(d => setUser(d.user)).catch(() => setUser(null));
    const out = () => setUser(null);
    window.addEventListener("expired", out);
    return () => window.removeEventListener("expired", out);
  }, []);
  if (user === undefined) return <p className="muted">Loading…</p>;
  if (!user) return <Login onLogin={u => { setTab(0); setUser(u); }} />;
  const admin = user.role === "admin";
  const tabs = admin ? ["Dashboard", "Employees", "Payroll", "Audit log"] : ["My payslips"];
  const pages = admin ? [<Dashboard />, <Employees />, <Payroll admin />, <Audit />] : [<Payroll />];
  async function logout() {
    try { await api("/auth/logout", "POST"); setUser(null); } catch (e) { alert(e.message); }
  }
  return <div className="shell">
    <aside>
      <strong className="logo">PayFlow</strong>
      <nav>{tabs.map((t, i) => <button key={t} className={i === tab ? "on" : ""} onClick={() => setTab(i)}>{t}</button>)}</nav>
      <div className="foot"><span>{user.name}</span><ThemeButton /><button onClick={logout}>Sign out</button></div>
    </aside>
    <main><div className="page" key={tab}>{pages[tab]}</div></main>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);