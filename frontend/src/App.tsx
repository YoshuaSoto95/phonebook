import { useEffect, useState } from "react";
import { createContact, deleteContact, listContacts } from "./api";
import type { Contact } from "./types";

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const totalPages = Math.max(1, Math.ceil(count / 10));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const data = await listContacts(page, search);
      setContacts(data.results as Contact[]);
      setCount(data.count);
    } catch (e: any) {
      setError(e.message || "Load error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [page, search]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const phone = String(f.get("phone") || "").trim();
    const email = String(f.get("email") || "").trim();

    if (!name || !phone) return alert("Name and phone are required");

    const newContact = await createContact({ name, phone, email });
    setContacts((prev) => [newContact, ...prev]); // <– agrega al estado
    e.currentTarget.reset();
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this contact?")) return;
    await deleteContact(id);
    load();
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-2xl font-bold mb-4">Phonebook</h1>

      <form onSubmit={onSubmit} className="space-y-3 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            name="name"
            placeholder="Name"
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2"
          />
          <input
            name="phone"
            placeholder="Phone"
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2"
          />
          <input
            name="email"
            placeholder="Email (optional)"
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2"
          />
        </div>
        <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10">
          Add contact
        </button>
      </form>

      <div className="mb-4">
        <input
          placeholder="Search by name/phone/email"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 w-full md:w-96"
        />
      </div>

      {loading && <p>Loading…</p>}
      {error && <p className="text-red-400">{error}</p>}

      <ul className="grid gap-3">
        {contacts.map((c) => (
          <li
            key={c.id}
            className="rounded-2xl p-4 bg-white/5 border border-white/10 flex items-center justify-between"
          >
            <div>
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-white/70">
                {c.phone}
                {c.email ? ` • ${c.email}` : ""}
              </p>
              <p className="text-xs text-white/40">
                {new Date(c.created_at).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => onDelete(c.id)}
              className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 border border-white/10 text-sm"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2 mt-6">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="px-3 py-1 rounded bg-white/10 disabled:opacity-40"
        >
          Prev
        </button>
        <span className="text-sm opacity-70">
          Page {page} / {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="px-3 py-1 rounded bg-white/10 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
