import { useEffect, useState } from "react";
import { fetchAll } from "../fetchAll";
import { money } from "../ui";
import "./dashboard.css";

export default function Dashboard() {
  const [period, setPeriod] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [state, setState] = useState({});

  useEffect(() => {
    if (!period) return;
    let current = true;
    const [year, month] = period.split("-").map(Number);
    setState({});
    Promise.all([
      fetchAll("/employees?status=active", "employees"),
      fetchAll(`/payroll?month=${month}&year=${year}`, "payrolls")
    ])
      .then(([employees, payrolls]) => current && setState({ employees, payrolls }))
      .catch(e => current && setState({ error: e.message }));
    return () => { current = false; };
  }, [period]);

  const { employees, payrolls, error } = state;
  const byDept = {};
  payrolls?.forEach(p => {
    const d = p.employeeSnapshot.department || "Other";
    byDept[d] = (byDept[d] || 0) + p.netSalary;
  });
  const max = Math.max(1, ...Object.values(byDept));
  const count = s => payrolls.filter(p => p.status === s).length;

  return <>
    <div className="row between">
      <h1>Dashboard</h1>
      <input type="month" min="2020-01" value={period} aria-label="Payroll month" onChange={e => setPeriod(e.target.value)} />
    </div>
    {error && <p className="error">{error}</p>}
    {!error && !payrolls && <div className="skeleton"><span /><span /><span /></div>}
    {payrolls && <>
      <div className="stats">
        {[
          ["Active employees", employees.length],
          ["Total net pay", money(payrolls.reduce((sum, p) => sum + p.netSalary, 0))],
          ["Draft", count("draft")],
          ["Approved", count("approved")],
          ["Paid", count("paid")]
        ].map(([label, value]) => <div className="card" key={label}><span className="muted">{label}</span><strong>{value}</strong></div>)}
      </div>
      <h2>Net pay by department</h2>
      {!payrolls.length && <p className="empty">No payroll for this month yet. Generate it from the Payroll page.</p>}
      {Object.entries(byDept).sort((a, b) => b[1] - a[1]).map(([dept, total]) =>
        <div className="bar" key={dept}>
          <span>{dept}</span>
          <div><i style={{ width: `${(total / max) * 100}%` }} /></div>
          <b>{money(total)}</b>
        </div>)}
    </>}
  </>;
}