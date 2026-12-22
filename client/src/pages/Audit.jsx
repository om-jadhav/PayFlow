import { useState } from "react";
import { useList, Table, Pager } from "../ui";

export default function Audit() {
  const [page, setPage] = useState(1), [type, setType] = useState("");
  const list = useList(`/audit-logs?page=${page}&targetType=${type}`);
  return <>
    <h1>Audit log</h1>
    <select value={type} aria-label="Filter by record type" onChange={e => { setType(e.target.value); setPage(1); }}>
      <option value="">All records</option><option>Employee</option><option>Payroll</option>
    </select>
    <Table state={list} rows={list.data?.logs} head={["When", "Who", "Action", "Details"]}>
      {l => <tr key={l._id}>
        <td>{new Date(l.createdAt).toLocaleString("en-IN")}</td>
        <td>{l.performedBy?.name || "Unknown"}</td>
        <td>{l.action.replace("_", " ")} {l.targetType.toLowerCase()}</td>
        <td><details><summary>View</summary><pre>{JSON.stringify(l.details, null, 2)}</pre></details></td></tr>}
    </Table>
    <Pager page={page} total={list.data?.pagination.totalPages} setPage={setPage} />
  </>;
}
