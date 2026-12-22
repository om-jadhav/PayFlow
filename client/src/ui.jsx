import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

export const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);
export const MONTHS = "January February March April May June July August September October November December".split(" ");

export function useList(path) {
  const [state, set] = useState({ loading: true });
  const load = useCallback(() => {
    api(path).then(data => set({ data })).catch(e => set({ error: e.message }));
  }, [path]);
  useEffect(() => { set(s => ({ ...s, loading: true })); load(); }, [load]);
  return { ...state, load };
}

export function Table({ state, rows, head, children }) {
  if (state.error) return <p className="error">{state.error}</p>;
  if (!state.data) return <div className="skeleton" role="status" aria-label="Loading">{[0, 1, 2, 3].map(i => <span key={i} />)}</div>;
  if (!rows?.length) return <p className="empty">No records found.</p>;
  return <div className="scroll"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(children)}</tbody></table></div>;
}

export function Pager({ page, total, setPage }) {
  return total > 1 && <div className="pager">
    <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
    <span>Page {page} of {total}</span>
    <button disabled={page >= total} onClick={() => setPage(page + 1)}>Next</button>
  </div>;
}

export function Modal({ title, onClose, onSubmit, fields, initial = {}, action }) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { await onSubmit(Object.fromEntries(new FormData(e.target))); onClose(); }
    catch (err) { setError(err.message); setBusy(false); }
  }
  return <div className="overlay"><form className="card modal" onSubmit={submit}>
    <h2>{title}</h2>
    <div className="grid">{fields.map(([name, label, type = "text", required = true]) =>
      <label key={name}>{label}
        {type === "status"
          ? <select name={name} defaultValue={initial[name]}><option value="active">Active</option><option value="inactive">Inactive</option></select>
          : <input name={name} type={type} required={required} defaultValue={initial[name]} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} />}
      </label>)}</div>
    {error && <p className="error">{error}</p>}
    <div className="row end"><button type="button" onClick={onClose}>Cancel</button><button className="primary" disabled={busy}>{action}</button></div>
  </form></div>;
}

export const Status = ({ value }) => <span className={"tag " + value}>{value}</span>;
