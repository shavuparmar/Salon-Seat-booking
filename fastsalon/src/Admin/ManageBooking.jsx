import { useEffect, useState, Fragment } from "react";
import { FaEye } from "react-icons/fa";

export default function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null); // for modal
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError(null);

        const user = JSON.parse(localStorage.getItem("user")); // logged in user info
        const userId = user?._id;

        const response = await fetch(`${import.meta.env.VITE_API_URL}api/bookings`, {
          headers: {
            "x-user-id": userId || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setBookings(data);
        } else if (data.bookings && Array.isArray(data.bookings)) {
          setBookings(data.bookings);
        } else {
          setBookings([]);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const openModal = (booking) => {
    setSelectedBooking(booking);
    document.body.style.overflow = 'hidden'; // prevent background scroll when modal open
  };

  const closeModal = () => {
    setSelectedBooking(null);
    document.body.style.overflow = ''; // restore scroll
  };

  return (
    <div className="p-4 max-w-full overflow-x-auto">
      <h2 className="text-2xl font-semibold mb-6 text-center md:text-left">All Bookings</h2>

      {loading ? (
        <p className="text-center text-gray-500">Loading bookings...</p>
      ) : error ? (
        <p className="text-center text-red-600">Error: {error}</p>
      ) : bookings.length === 0 ? (
        <p className="text-center text-gray-500">No bookings found.</p>
      ) : (
        <table className="min-w-full border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <thead className="bg-pink-50">
            <tr>
              {[
                "Name",
                "Email",
                "Phone",
                "Seat",
                "Date",
                "Time",
                "Service",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="p-3 text-left text-sm font-medium text-pink-700 border-b border-pink-200"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white">
            {bookings.map((b) => (
              <tr
                key={b._id}
                className="border-b border-pink-100 hover:bg-pink-50 transition cursor-pointer"
              >
                <td className="p-3 text-sm text-pink-900 whitespace-nowrap">
                  {b.user?.name || b.name || "N/A"}
                </td>
                <td className="p-3 text-sm text-pink-900 whitespace-nowrap">
                  {b.user?.email || b.email || "N/A"}
                </td>
                <td className="p-3 text-sm text-pink-900 whitespace-nowrap">{b.phone}</td>
                <td className="p-3 text-sm text-pink-900 whitespace-nowrap">
                  {b.seat?.name || "N/A"}
                </td>
                <td className="p-3 text-sm text-pink-900 whitespace-nowrap">{b.date}</td>
                <td className="p-3 text-sm text-pink-900 whitespace-nowrap">{b.time}</td>
                <td className="p-3 text-sm text-pink-900 whitespace-nowrap">{b.service}</td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => openModal(b)}
                    aria-label={`View details for booking by ${b.user?.name || b.name}`}
                    className="inline-flex items-center justify-center p-2 rounded-md text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-400"
                  >
                    <FaEye />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal */}
      {selectedBooking && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
            onClick={closeModal}
          ></div>

          {/* Modal Content */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto p-6 relative">
              <button
                onClick={closeModal}
                aria-label="Close modal"
                className="absolute top-3 right-3 text-pink-600 hover:text-pink-800 focus:outline-none"
                style={{ fontSize: "1.5rem", fontWeight: "bold" }}
              >
                &times;
              </button>
              <h3 className="text-xl font-semibold text-pink-700 mb-4">Booking Details</h3>

              <div className="space-y-2 text-pink-900 text-sm">
                <p><strong>User Name:</strong> {selectedBooking.user?.name || selectedBooking.name || "N/A"}</p>
                <p><strong>User Email:</strong> {selectedBooking.user?.email || selectedBooking.email || "N/A"}</p>
                <p><strong>User Phone:</strong> {selectedBooking.phone || "N/A"}</p>
                <p><strong>Booking Date:</strong> {selectedBooking.date || "N/A"}</p>
                <p><strong>Booking Time:</strong> {selectedBooking.time || "N/A"}</p>
                <p><strong>Service:</strong> {selectedBooking.service || "N/A"}</p>
                <p><strong>Seat Name:</strong> {selectedBooking.seat?.name || "N/A"}</p>
                <p><strong>Seat Location:</strong> {selectedBooking.seat?.location || "N/A"}</p>
                <p><strong>Seat Price:</strong> ₹{selectedBooking.seat?.price ?? "N/A"}</p>
                <p><strong>Additional Notes:</strong> {selectedBooking.notes || "N/A"}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
