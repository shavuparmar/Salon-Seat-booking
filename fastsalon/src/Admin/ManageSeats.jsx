import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminSidebar";

export default function AdminSeatManager() {
  const [seats, setSeats] = useState([]);
  const [form, setForm] = useState({ name: "", location: "", price: "", isAvailable: true });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const apiBase = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchSeats();
  }, []);

  async function fetchSeats() {
    try {
      const res = await fetch(`${apiBase}api/seats`);
      const data = await res.json();
      setSeats(data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Failed to load seats.");
    }
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const url = editingId ? `${apiBase}api/seats/${editingId}` : `${apiBase}api/seats`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to save seat");

      alert(editingId ? "Seat updated successfully!" : "Seat added successfully!");
      setForm({ name: "", location: "", price: "", isAvailable: true });
      setEditingId(null);
      fetchSeats();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSeat(id) {
    if (!window.confirm("Are you sure you want to delete this seat?")) return;

    try {
      const res = await fetch(`${apiBase}/api/seats/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Delete failed");
      alert("Seat deleted.");
      fetchSeats();
    } catch (err) {
      alert(err.message);
    }
  }

  function handleEdit(seat) {
    setForm({
      name: seat.name,
      location: seat.location || "",
      price: seat.price,
      isAvailable: seat.isAvailable,
    });
    setEditingId(seat._id);
  }

  return (
   
      <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Salon Seats</h2>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-lg p-6 border mb-8 shadow"
        >
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="p-3 rounded border"
            placeholder="Seat Name"
            required
          />
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            className="p-3 rounded border"
            placeholder="Location"
          />
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            className="p-3 rounded border"
            placeholder="Price"
            required
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isAvailable"
              checked={form.isAvailable}
              onChange={handleChange}
            />
            Available
          </label>

          <button
            type="submit"
            disabled={loading}
            className="col-span-1 md:col-span-2 bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2 px-4 rounded transition"
          >
            {editingId ? "Update Seat" : "Add Seat"}
          </button>
        </form>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-lg shadow border">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-pink-100 text-pink-800">
              <tr>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Available</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {seats.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-6 text-gray-500">
                    No seats found.
                  </td>
                </tr>
              ) : (
                seats.map((seat) => (
                  <tr key={seat._id} className="border-t hover:bg-gray-50">
                    <td className="py-3 px-4">{seat.name}</td>
                    <td className="py-3 px-4">{seat.location || "-"}</td>
                    <td className="py-3 px-4">₹{seat.price}</td>
                    <td className="py-3 px-4">{seat.isAvailable ? "Yes" : "No"}</td>
                    <td className="py-3 px-4 flex gap-3 justify-center">
                      <button
                        onClick={() => handleEdit(seat)}
                        className="text-blue-500 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteSeat(seat._id)}
                        className="text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    
  );
}
