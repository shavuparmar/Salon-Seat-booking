import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import HomePage from "./Pages/HomePage.jsx";
import BookingPage from "./Pages/BookingPage.jsx";
import LoginPage from "./Pages/LoginPage.jsx";
import RegisterPage from "./Pages/RegisterPage.jsx";
import ProfilePage from "./Pages/Profile.jsx";

import AdminPanel from "./Admin/AdminSidebar.jsx";
import ManageUser from "./Admin/ManageUser.jsx";
import ManageSeats from "./Admin/ManageSeats.jsx";
import ManageUsers from "./Admin/ManageUser.jsx";
import ManageBookings from "./Admin/ManageBooking.jsx";

const AllRoutes = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "booking",
    element: <BookingPage />,
  },
  {
    path: "login",
    element: <LoginPage />,
  },
  {
    path: "register",
    element: <RegisterPage />,
  },
  {
    path: "profile",
    element: <ProfilePage />,
  },
  {
    path: "*",
    element: <div>404 - Page Not Found</div>,
  },
  {
    path: "admin",
    element: <AdminPanel />, // Layout with sidebar and <Outlet />
    children: [
      {
        path: "user", // → /admin/users
        element: <ManageUser />, // or ManageUsers, whichever you're using
      },
      {
        path: "seats", // → /admin/seats
        element: <ManageSeats />,
      },
      {
        path: "bookings", // example additional route → /admin/bookings
        element:<ManageBookings/>
      }
    ],
  }
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={AllRoutes} />
  </StrictMode>
);
