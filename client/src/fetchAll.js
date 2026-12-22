import { api } from "./api";

export async function fetchAll(path, key) {
  let page = 1, pages = 1, rows = [];
  do {
    const data = await api(`${path}${path.includes("?") ? "&" : "?"}limit=100&page=${page}`);
    rows = rows.concat(data[key]);
    pages = data.pagination.totalPages;
  } while (++page <= pages);
  return rows;
}