import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ShowBooking.css";

const ShowBooking = () => {
  const [bookings, setBookings] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [name, setName] = useState("");
  const [event, setEvent] = useState("");
  const [time, setTime] = useState("");
  const [phone, setPhone] = useState("");
  const [deletedBooking, setDeletedBooking] = useState(null);
  const [showUndo, setShowUndo] = useState(false);
  const [deleteTimer, setDeleteTimer] = useState(null);

  const fetchBookings = () => {
    axios
      .get("https://events-be-t8yn.onrender.com/get")
      .then((res) => setBookings(res.data))
      .catch((err) => console.error("Error fetching bookings:", err));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const formatTime = (timeString) => {
    return timeString.replace("T", " ");
  };

  const handleDelete = (id) => {
    if(window.confirm("Are you sure you want to delete this booking?")) {
      deleteBooking(id);
    }
  };

  const deleteBooking = (id) => {  
    const bookingToDelete = bookings.find((b) => b._id === id);

  setDeletedBooking(bookingToDelete);
   setBookings(bookings.filter((b) => b._id !== id));

  setShowUndo(true);

  const timer = setTimeout(() => { 
    axios
      .delete(`https://events-be-t8yn.onrender.com/delete/${id}`)
      .catch((err) => console.error("Error deleting:", err));

      setShowUndo(false);
      setDeletedBooking(null);

  },5000);
  setDeleteTimer(timer);
};

const handleUndo = () => {
  if (deletedBooking) {
    clearTimeout(deleteTimer);

    setBookings((prev) => [...prev, deletedBooking]);

    setDeletedBooking(null);
    setShowUndo(false);
  }
};

  const openModal = (booking) => {
    setSelectedId(booking._id);
    setName(booking.name);
    setEvent(booking.event);
    setTime(booking.time);
    setPhone(booking.phone);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    axios
      .put(`https://events-be-t8yn.onrender.com/update/${selectedId}`, { name, event, time, phone })
      .then(() => {
        fetchBookings();
        closeModal();
      })
      .catch((err) => console.error("Error updating:", err));
  };

  return (
    <div className="records-container">
      <h2>All Event Bookings</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Event</th>
            <th>Date</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
       <tbody className="desktop-table">
  {bookings.length > 0 ? (
    bookings.map((booking, index) => (
      <tr key={index}>
        <td>{booking.name}</td>
        <td>{booking.event}</td>
        <td>{formatTime(booking.time)}</td>
        <td>{booking.phone}</td>
        <td>
          <div className="action-buttons">
            <button
              className="btn-update"
              onClick={() => openModal(booking)}
            >
              Update
            </button>
            <button
              className="btn-delete"
              onClick={() => handleDelete(booking._id)}
            >
              Delete
            </button>
          </div>
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="5">No bookings found</td>
    </tr>
  )}
</tbody>
      </table>

      <div className="mobile-cards">
  {bookings.map((booking) => (
    <div className="booking-card" key={booking._id}>
      <div className="card-row">
        <strong>Name:</strong> {booking.name}
      </div>

      <div className="card-row">
        <strong>Event:</strong> {booking.event}
      </div>

      <div className="card-row">
        <strong>Date:</strong> {formatTime(booking.time)}
      </div>

      <div className="card-row">
        <strong>Phone:</strong> {booking.phone}
      </div>

      <div className="card-buttons">
        <button
          className="btn-update"
          onClick={() => openModal(booking)}
        >
          Update
        </button>

        <button
          className="btn-delete"
          onClick={() => handleDelete(booking._id)}
        >
          Delete
        </button>
      </div>
    </div>
  ))}
</div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Update Booking</h3>
            <form onSubmit={handleUpdateSubmit}>
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Event"
                value={event}
                onChange={(e) => setEvent(e.target.value)}
                required
              />
              <input
                type="datetime-local"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <div className="modal-actions">
                <button type="submit" className="btn-update">Save</button>
                <button type="button" className="btn-delete" onClick={closeModal}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showUndo && (
  <div className="undo-toast">
    Booking deleted!! undo the change?
    <button onClick={handleUndo}>Undo</button>
  </div>
)}
    </div>
  );
};

export default ShowBooking;
