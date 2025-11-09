const API = import.meta.env.VITE_API_URL;

export type Page<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export async function listContacts(page = 1, search = ""): Promise<Page<any>> {
  const url = new URL(`${API}/contacts/`);
  url.searchParams.set("page", String(page));
  if (search) url.searchParams.set("search", search);
  const res = await fetch(url);
  if (!res.ok) throw new Error("Error listing contacts");
  return res.json();
}

export async function createContact(payload: {
  name: string;
  phone: string;
  email?: string;
  favorite?: boolean;
}) {
  const res = await fetch(`${API}/contacts/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error creating contact");
  return res.json();
}

export async function deleteContact(id: number) {
  const res = await fetch(`${API}/contacts/${id}/`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error deleting contact");
}
