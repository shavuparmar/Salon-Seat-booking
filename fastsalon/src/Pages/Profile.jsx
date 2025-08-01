import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ensure API_BASE ends with slash
  const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/?$/, "/");

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      navigate("/login");
      return;
    }

    let parsedUser;
    try {
      parsedUser = JSON.parse(storedUser);
    } catch {
      navigate("/login");
      return;
    }

    if (!parsedUser || !parsedUser._id) {
      navigate("/login");
      return;
    }

    const userId = parsedUser._id;

    // Fetch user profile with header
    const fetchUserProfile = async () => {
      try {
        const res = await fetch(`${API_BASE}api/user/${userId}`, {
          headers: {
            "x-user-id": userId,
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) throw new Error("Failed to fetch user profile");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load user profile");
      }
    };

    // Fetch bookings with header
   const fetchBookings = async () => {
  try {
    const res = await fetch(`${API_BASE}api/bookings`, {
      headers: {
        "x-user-id": userId,
        "Content-Type": "application/json",
      },
    });

    if (res.status === 404) {
      // No bookings found
      setBookings([]);
      return;
    }

    if (!res.ok) {
      throw new Error("Failed to fetch bookings");
    }

    const data = await res.json();
    const bookingsData = Array.isArray(data) ? data : data.bookings || [];
    setBookings(bookingsData);
  } catch (err) {
    console.error(err);
    // Don't show error if it's just empty bookings
    setBookings([]);
  } finally {
    setLoading(false);
  }
};

    fetchUserProfile();
    fetchBookings();
  }, [navigate, API_BASE]);

  const handleDownloadReceipt = (booking) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("Salon Booking Receipt", 20, 20);
    doc.setFontSize(14);

    doc.text(`Booking ID: ${booking._id}`, 20, 40);
    doc.text(`User: ${user?.username || "N/A"}`, 20, 50);
    doc.text(`Email: ${user?.email || "N/A"}`, 20, 60);

    doc.text(`Seat Name: ${booking.seat?.name || "N/A"}`, 20, 80);
    doc.text(`Seat Location: ${booking.seat?.location || "N/A"}`, 20, 90);

    const dateStr = booking.bookingDate
      ? new Date(booking.bookingDate).toLocaleDateString()
      : "N/A";
    doc.text(`Booking Date: ${dateStr}`, 20, 100);

    if (booking.seat?.price !== undefined) {
      doc.text(`Price: ₹${booking.seat.price.toFixed(2)}`, 20, 110);
    }

    const createdAtStr = booking.createdAt
      ? new Date(booking.createdAt).toLocaleString()
      : "N/A";
    doc.text(`Booking Created At: ${createdAtStr}`, 20, 120);

    doc.setFontSize(12);
    doc.text("Thank you for booking with us!", 20, 140);
    doc.save(`BookingReceipt_${booking._id}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="text-lg font-medium">Loading bookings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto p-6 mt-12 bg-red-100 border border-red-400 text-red-700 rounded-md">
        {error}
      </div>
    );
  }

  return (
    <main className="max-w-5xl mx-auto p-6 sm:p-10">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 sm:mb-0">
          Welcome, {user?.username || "User"}
        </h1>
        <button
          onClick={handleLogout}
          className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md"
        >
          Logout
        </button>
      </header>

      <section>
        <div className=" flex justify-between">
          <h2 className="text-3xl font-semibold text-gray-800 mb-6 border-b border-gray-300 pb-2">
            Your Bookings
          </h2>
          <button className="px-5 py-2 h-10 bg-blue-400 hover:bg-blue-700 text-white rounded-md" onClick={() => {
            window.location.href = "/booking";
          }}>
            Book Seat
          </button>
        </div>

        {bookings.length === 0 ? (
          <p className="text-gray-600 text-lg">You have no bookings yet.</p>
        ) : (
          <ul className="space-y-6">
            {bookings.map(({ _id, seat, bookingDate, createdAt }) => (
              <li
                key={_id}
                className="border rounded-lg shadow-md p-6 bg-white flex flex-col sm:flex-row sm:justify-between sm:items-center"
              >
                <div>
                  <p className="text-xl font-semibold text-gray-900 mb-1">
                    Seat: <span className="font-normal">{seat?.name || "N/A"}</span>
                  </p>
                  <p className="text-gray-700 mb-1">
                    Date:{" "}
                    {bookingDate
                      ? new Date(bookingDate).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                      : "N/A"}
                  </p>
                  {seat?.price !== undefined && (
                    <p className="text-gray-700">Price: ₹{seat.price.toFixed(2)}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDownloadReceipt({ _id, seat, bookingDate, createdAt })}
                  className="mt-4 sm:mt-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-semibold"
                >
                  Download Receipt
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
