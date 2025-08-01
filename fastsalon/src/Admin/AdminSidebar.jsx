import { NavLink, Outlet } from "react-router-dom";
import { useState } from "react";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { key: "seats", label: "Manage Seats", path: "/admin/seats" },
    { key: "bookings", label: "Manage Bookings", path:"/admin/bookings" },
    { key: "users", label: "Manage Users", path: "/admin/user" },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white
          transform transition-transform duration-300 ease-in-out
          md:relative md:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <h1 className="text-xl font-bold">Admin Panel</h1>
          {/* Close button on mobile */}
          <button
            className="md:hidden text-white focus:outline-none"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>
        <nav className="flex flex-col mt-4 space-y-1 px-4">
          {menuItems.map(({ key, label, path }) => (
            <NavLink
              key={key}
              to={path}
              className={({ isActive }) =>
                `block rounded-md px-4 py-2 text-sm font-medium
                hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500
                ${isActive ? "bg-indigo-600" : "bg-transparent"}`
              }
              onClick={() => setSidebarOpen(false)} // Close sidebar on mobile when clicked
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Content overlay for mobile when sidebar is open */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main content area */}
      <div className="flex flex-col flex-1 md:ml-64">
        {/* Top bar for mobile */}
        <header className="flex items-center justify-between bg-white border-b border-gray-300 px-4 py-3 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Open sidebar"
          >
            ☰
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Admin Panel</h1>
          <div></div> {/* placeholder for right-side */}
        </header>

        {/* Outlet renders matched child routes here */}
        <main className="p-6 overflow-auto">{<Outlet />}</main>
      </div>
    </div>
  );
}
