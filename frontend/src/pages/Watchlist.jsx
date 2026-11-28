
import { useEffect, useMemo, useState } from "react";
import {
  Star, Plus, Globe, Mail, Phone, MessageCircle,
  Search, Trash2, X, ShieldAlert
} from "lucide-react";
import "./Watchlist.css";

const getStorageKey = () => {
  const token = localStorage.getItem("token");
  return token ? `watchlist_${token}` : "watchlist_guest";
};

const categories = [
  "Suspicious Domain",
  "Suspicious Email",
  "Phone Number",
  "Social Media"
];

const icons = {
  "Suspicious Domain": Globe,
  "Suspicious Email": Mail,
  "Phone Number": Phone,
  "Social Media": MessageCircle
};

export default function Watchlist() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    value: "",
    category: "Suspicious Domain",
    note: ""
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(getStorageKey()) || "[]"
      );
      setItems(Array.isArray(saved) ? saved : []);
    } catch {
      setItems([]);
    }
  }, []);

  const saveItems = (updated) => {
    setItems(updated);
    localStorage.setItem(getStorageKey(), JSON.stringify(updated));
  };

  const addItem = (e) => {
    e.preventDefault();

    if (!form.value.trim()) return;

    const newItem = {
      id: crypto.randomUUID(),
      value: form.value.trim(),
      category: form.category,
      note: form.note.trim(),
      date: new Date().toLocaleDateString()
    };

    saveItems([newItem, ...items]);

    setForm({
      value: "",
      category: "Suspicious Domain",
      note: ""
    });

    setShowForm(false);
  };

  const deleteItem = (id) => {
    saveItems(items.filter((item) => item.id !== id));
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.value.toLowerCase().includes(search.toLowerCase()) ||
        item.note.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.category === filter;

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  return (
    <div className="watchlist-page">
      <div className="page-title">
        <div>
          <h1>Watchlist</h1>
          <p>Save and monitor suspicious domains, contacts and entities.</p>
        </div>

        <button className="primary-btn" onClick={() => setShowForm(true)}>
          <Plus size={17} /> Add to Watchlist
        </button>
      </div>

      <div className="watch-summary">
        <div className="card watch-stat">
          <Star size={21} />
          <div>
            <strong>{items.length}</strong>
            <span>Saved Items</span>
          </div>
        </div>

        <div className="card watch-stat">
          <ShieldAlert size={21} />
          <div>
            <strong>
              {items.filter(x => x.category === "Suspicious Domain").length}
            </strong>
            <span>Suspicious Domains</span>
          </div>
        </div>
      </div>

      <div className="watch-toolbar">
        <div className="watch-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved items..."
          />
        </div>

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      {filteredItems.length === 0 ? (
        <div className="card watch-empty">
          <Star size={38} />
          <h3>{items.length === 0 ? "Your Watchlist is Empty" : "No Results Found"}</h3>
          <p>
            {items.length === 0
              ? "Save suspicious websites, emails, phone numbers and social profiles here."
              : "Try another search or category."}
          </p>
          {items.length === 0 && (
            <button className="primary-btn" onClick={() => setShowForm(true)}>
              <Plus size={17} /> Add First Item
            </button>
          )}
        </div>
      ) : (
        <section className="watch-grid">
          {filteredItems.map(item => {
            const Icon = icons[item.category] || Globe;

            return (
              <div className="card watch-card" key={item.id}>
                <div className="watch-card-top">
                  <div className="watch-item-icon">
                    <Icon size={21} />
                  </div>
                  <button
                    className="watch-delete"
                    onClick={() => deleteItem(item.id)}
                    title="Delete item"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <span className="watch-category">{item.category}</span>
                <h3>{item.value}</h3>
                <p>{item.note || "No additional notes added."}</p>
                <small>Added: {item.date}</small>
              </div>
            );
          })}
        </section>
      )}

      {showForm && (
        <div className="watch-modal-overlay">
          <div className="watch-modal">
            <div className="watch-modal-heading">
              <div>
                <h2>Add to Watchlist</h2>
                <p>Save a suspicious entity for future reference.</p>
              </div>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>

            <form onSubmit={addItem}>
              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({...form, category: e.target.value})}
              >
                {categories.map(category => (
                  <option key={category}>{category}</option>
                ))}
              </select>

              <label>Website / Email / Contact</label>
              <input
                value={form.value}
                onChange={(e) => setForm({...form, value: e.target.value})}
                placeholder="Enter suspicious website or contact"
                required
              />

              <label>Reason / Notes</label>
              <textarea
                value={form.note}
                onChange={(e) => setForm({...form, note: e.target.value})}
                placeholder="Why are you saving this item?"
                rows={3}
              />

              <div className="watch-modal-actions">
                <button type="button" className="watch-cancel" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  <Plus size={16} /> Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
