import { useState } from "react";
import { api } from "../api";
import { useList, Table, Pager, Modal, Status, money } from "../ui";

const SALARY = ["basic", "hra", "allowances", "deductions"];
const FIELDS = [["employeeCode", "Employee code"], ["fullName", "Full name"], ["email", "Email", "email"], ["phone", "Phone", "tel", false],
  ["department", "Department"], ["designation", "Designation"], ["joiningDate", "Joining date", "date"],
  ["basic", "Basic salary", "number"], ["hra", "HRA", "number"], ["allowances", "Allowances", "number"], ["deductions", "Deductions", "number"]];

export default function Employees() {
  const [page, setPage] = useState(1), [search, setSearch] = useState(""), [edit, setEdit] = useState(null);
  const list = useList(`/employees?page=${page}&search=${encodeURIComponent(search)}`);

  async function save(v) {
    const salary = Object.fromEntries(SALARY.map(k => [k, Number(v[k])]));
    SALARY.forEach(k => delete v[k]);
    await api(edit._id ? `/employees/${edit._id}` : "/employees", edit._id ? "PUT" : "POST", { ...v, salary });
    list.load();
  }
  async function deactivate(e) {
    if (!confirm(`Deactivate ${e.fullName}? They will no longer be able to sign in.`)) return;
    try { await api(`/employees/${e._id}/deactivate`, "PATCH"); list.load(); } catch (err) { alert(err.message); }
  }

  return <>
    <div className="row between"><h1>Employees</h1><button className="primary" onClick={() => setEdit({})}>Add employee</button></div>
    <form className="row" onSubmit={e => { e.preventDefault(); setPage(1); setSearch(e.target.q.value); }}>
      <input name="q" placeholder="Name, email, code or department" /><button>Search</button>
    </form>
    <Table state={list} rows={list.data?.employees} head={["Employee", "Role", "Basic", "Status", "Actions"]}>
      {e => <tr key={e._id}>
        <td><b>{e.fullName}</b><small>{e.employeeCode} · {e.email}</small></td>
        <td>{e.designation}<small>{e.department}</small></td>
        <td>{money(e.salary.basic)}</td>
        <td><Status value={e.status} /></td>
        <td className="actions">
          <button onClick={() => setEdit(e)}>Edit</button>
          {e.status === "active" && <button onClick={() => deactivate(e)}>Deactivate</button>}
        </td></tr>}
    </Table>
    <Pager page={page} total={list.data?.pagination.totalPages} setPage={setPage} />
    {edit && <Modal title={edit._id ? "Edit employee" : "Add employee"} action={edit._id ? "Save changes" : "Add employee"}
      onClose={() => setEdit(null)} onSubmit={save}
      initial={edit._id ? { ...edit, ...edit.salary, joiningDate: edit.joiningDate?.slice(0, 10) } : { hra: 0, allowances: 0, deductions: 0 }}
      fields={[...FIELDS, edit._id ? ["status", "Status", "status"] : ["password", "Temporary password (8+ characters)", "password"]]} />}
  </>;
}
