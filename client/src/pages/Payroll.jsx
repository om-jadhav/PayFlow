import { useState } from "react";
import { api } from "../api";
import { fetchAll } from "../fetchAll";
import { useList, Table, Pager, Modal, Status, money, MONTHS } from "../ui";

export default function Payroll({ admin }) {
  const [page, setPage] = useState(1), [status, setStatus] = useState(""), [edit, setEdit] = useState(null);
  const [note, setNote] = useState("");
  const base = admin ? "/payroll" : "/payroll/my";
  const list = useList(`${base}?page=${page}&status=${status}`);
  const now = new Date();

  async function run(path, method, body) {
    setNote("");
    try { const d = await api(path, method, body); setNote(d.message); list.load(); } catch (e) { setNote(e.message); }
  }
  function generate(e) {
    e.preventDefault();
    run("/payroll/generate", "POST", { month: Number(e.target.month.value), year: Number(e.target.year.value) });
  }
  async function adjust(v) {
    await api(`/payroll/${edit._id}/adjust`, "PATCH", Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Number(x)])));
    list.load();
  }
  async function exportCsv() {
    setNote("");
    try {
      const rows = await fetchAll(`${base}?status=${status}`, "payrolls");
      if (!rows.length) return setNote("No records to export.");
      // Quote every cell and neutralise spreadsheet formulas
      const cell = v => {
        const text = String(v ?? "");
        return `"${(/^[=+\-@\t\r]/.test(text) ? "'" + text : text).replace(/"/g, '""')}"`;
      };
      const csv = [
        ["Code", "Name", "Department", "Month", "Year", "Gross", "Deductions", "Net", "Status"],
        ...rows.map(p => [p.employeeSnapshot.employeeCode, p.employeeSnapshot.fullName, p.employeeSnapshot.department,
          MONTHS[p.month - 1], p.year, p.grossSalary, p.deductions, p.netSalary, p.status])
      ].map(r => r.map(cell).join(",")).join("\r\n");
      const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url; a.download = "payroll.csv"; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { setNote(e.message); }
  }

  return <>
    <h1>{admin ? "Payroll" : "My payslips"}</h1>
    {admin && <form className="card row" onSubmit={generate}>
      <select name="month" defaultValue={now.getMonth() + 1} aria-label="Month">{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
      <input name="year" type="number" min="2020" defaultValue={now.getFullYear()} aria-label="Year" />
      <button className="primary">Generate payroll</button>
    </form>}
    {note && <p role="status" className="note">{note}</p>}
    <div className="row between">
      <select value={status} aria-label="Filter by status" onChange={e => { setStatus(e.target.value); setPage(1); }}>
        <option value="">All statuses</option><option value="draft">Draft</option><option value="approved">Approved</option><option value="paid">Paid</option>
      </select>
      <button onClick={exportCsv}>Export CSV</button>
    </div>
    <Table state={list} rows={list.data?.payrolls} head={[admin ? "Employee" : "Period", "Gross", "Deductions", "Net pay", "Status", "Actions"]}>
      {p => <tr key={p._id}>
        <td><b>{admin ? p.employeeSnapshot.fullName : `${MONTHS[p.month - 1]} ${p.year}`}</b>
          {admin && <small>{p.employeeSnapshot.employeeCode} · {MONTHS[p.month - 1]} {p.year}</small>}</td>
        <td>{money(p.grossSalary)}</td><td>{money(p.deductions)}</td><td><b>{money(p.netSalary)}</b></td>
        <td><Status value={p.status} /></td>
        <td className="actions">
          {admin && p.status === "draft" && <><button onClick={() => setEdit(p)}>Adjust</button><button onClick={() => run(`/payroll/${p._id}/approve`, "PATCH")}>Approve</button></>}
          {admin && p.status === "approved" && <button onClick={() => confirm("Mark this salary as paid?") && run(`/payroll/${p._id}/pay`, "PATCH")}>Mark paid</button>}
          {(admin || p.status === "paid") && <a className="btn" href={`/api${base}/${p._id}/payslip`} target="_blank" rel="noreferrer">Payslip</a>}
        </td></tr>}
    </Table>
    <Pager page={page} total={list.data?.pagination.totalPages} setPage={setPage} />
    {edit && <Modal title={`Adjust pay for ${edit.employeeSnapshot.fullName}`} action="Save changes" onClose={() => setEdit(null)} onSubmit={adjust}
      initial={{ ...edit.earnings, deductions: edit.deductions }}
      fields={[["basic", "Basic", "number"], ["hra", "HRA", "number"], ["allowances", "Allowances", "number"], ["bonus", "Bonus", "number"], ["deductions", "Deductions", "number"]]} />}
  </>;
}