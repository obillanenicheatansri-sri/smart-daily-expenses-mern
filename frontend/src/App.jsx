import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api/expenses';
const CATEGORIES = ['Food', 'Travel', 'Hostel', 'Bills', 'Other'];

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', date: '', notes: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchExpenses = async (selectedCategory = filter) => {
    try {
      setLoading(true);
      const url = selectedCategory === 'All' ? API_URL : `${API_URL}?category=${selectedCategory}`;
      const res = await axios.get(url);
      setExpenses(res.data);
      setError('');
    } catch {
      setError('Could not load expenses. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses(filter);
  }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Please enter a title.');
    if (!form.amount || Number(form.amount) <= 0) return setError('Amount must be greater than 0.');

    const payload = {
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date || new Date().toISOString().split('T')[0],
      notes: form.notes.trim()
    };

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
        setEditingId(null);
      } else {
        await axios.post(API_URL, payload);
      }
      setForm({ title: '', amount: '', category: 'Food', date: '', notes: '' });
      setError('');
      fetchExpenses(filter);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save expense.');
    }
  };

  const handleEdit = (exp) => {
    setEditingId(exp._id);
    setForm({
      title: exp.title,
      amount: exp.amount,
      category: exp.category,
      date: exp.date ? exp.date.split('T')[0] : '',
      notes: exp.notes || ''
    });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchExpenses(filter);
    } catch {
      setError('Failed to delete expense.');
    }
  };

  const totalAmount = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);

  return (
    <div className="container">
      <header className="header">
        <h1>Smart Daily Expenses</h1>
        <p>Track your daily spending easily with MERN Stack</p>
      </header>

      <div className="summary-card">
        <div>
          <span>Total Spend ({filter})</span>
          <h2>₹{totalAmount.toFixed(2)}</h2>
        </div>
        <div>
          <span>Total Entries</span>
          <h2>{expenses.length}</h2>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      <form className="expense-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Expense' : 'Add New Expense'}</h3>
        <div className="form-grid">
          <input
            type="text"
            placeholder="Title (e.g., Lunch, Bus Ticket)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            type="number"
            placeholder="Amount (₹)"
            step="0.01"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </div>
        <input
          type="text"
          className="notes-input"
          placeholder="Notes (optional)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {editingId ? 'Update Expense' : 'Add Expense'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setEditingId(null);
                setForm({ title: '', amount: '', category: 'Food', date: '', notes: '' });
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="list-header">
        <h3>Expense History</h3>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="empty-text">Loading expenses...</p>
      ) : expenses.length === 0 ? (
        <p className="empty-text">No expenses found. Add your first expense above!</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp._id}>
                  <td>
                    <strong>{exp.title}</strong>
                    {exp.notes && <div className="note-sub">{exp.notes}</div>}
                  </td>
                  <td><span className="badge">{exp.category}</span></td>
                  <td>{new Date(exp.date).toLocaleDateString('en-IN')}</td>
                  <td className="amount">₹{Number(exp.amount).toFixed(2)}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(exp)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(exp._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}