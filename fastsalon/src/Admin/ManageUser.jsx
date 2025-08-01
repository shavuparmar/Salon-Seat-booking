import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Base API URL from env
const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("user"));
  const currentUserId = currentUser?._id || currentUser?.id;
  const currentUserRole = currentUser?.role;

  useEffect(() => {
    if (!currentUserId) {
      navigate("/login");
      return;
    }

    if (currentUserRole !== "admin") {
      alert("Access denied: Admins only.");
      navigate("/");
      return;
    }

    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/users`, {
        headers: {
          "x-user-id": currentUserId,
        },
      });

      const contentType = response.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        throw new Error("Invalid response from server");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch users");
      }

      setUsers(data);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (id === currentUserId) {
      alert("You cannot delete yourself.");
      return;
    }

    if (!window.confirm("Delete this user?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/users/${id}`, {
        method: "DELETE",
        headers: {
          "x-user-id": currentUserId,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete user");
      }

      alert("User deleted successfully");
      fetchUsers();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleRoleChange = async (id, newRole) => {
    if (id === currentUserId) {
      alert("You cannot change your own role.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/users/${id}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUserId,
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update role");
      }

      alert("Role updated successfully");
      fetchUsers();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="p-4 max-w-full overflow-x-auto">
      <h2 className="text-2xl font-bold mb-4">Manage Users</h2>

      {loading ? (
        <p className="text-center text-gray-600">Loading users...</p>
      ) : users.length === 0 ? (
        <p className="text-center text-gray-600">No users found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300 shadow rounded">
            <thead className="bg-indigo-50 text-indigo-800">
              <tr>
                <th className="px-4 py-2 text-left border">Username</th>
                <th className="px-4 py-2 text-left border">Email</th>
                <th className="px-4 py-2 text-left border">Role</th>
                <th className="px-4 py-2 text-center border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-indigo-100">
                  <td className="px-4 py-2 border">{user.username}</td>
                  <td className="px-4 py-2 border">{user.email}</td>
                  <td className="px-4 py-2 border capitalize">{user.role}</td>
                  <td className="px-4 py-2 border text-center space-x-2">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      className="border rounded px-2 py-1"
                      disabled={user._id === currentUserId}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      onClick={() => handleDelete(user._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                      disabled={user._id === currentUserId}
                    >
                      Delete
                    </button>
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
