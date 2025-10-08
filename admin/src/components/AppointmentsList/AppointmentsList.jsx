import React, { useContext, useEffect, useState } from "react";
import { AdminContext } from "../../store/store";
import { Calendar, Clock, User, Stethoscope, Pencil } from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import axios from "axios";

// -------------------------
// Edit Modal Component
// -------------------------
const AppointmentEditModal = ({ open, onClose, appointment, onSave }) => {
  const [formData, setFormData] = useState(appointment || {});

  useEffect(() => {
    setFormData(appointment || {});
  }, [appointment]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = () => {
    const normalizedData = {
      ...formData,
      status: formData.status?.toLowerCase(),
      paymentStatus: formData.paymentStatus?.toLowerCase(),
    };
    onSave(normalizedData);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-lg">
        <h2 className="text-xl font-bold mb-6 text-purple-900">
          Reschedule Appointment
        </h2>

        <div className="space-y-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-purple-800 mb-1">
              Appointment Date
            </label>
            <DatePicker
              selected={formData.slotDate ? new Date(formData.slotDate) : null}
              onChange={(date) =>
                setFormData((prev) => ({
                  ...prev,
                  slotDate: date ? date.toISOString().split("T")[0] : "",
                }))
              }
              dateFormat="yyyy-MM-dd"
              className="w-full border border-purple-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
              placeholderText="Select a date"
              minDate={new Date()}
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium text-purple-800 mb-1">
              Appointment Time
            </label>
            <input
              type="time"
              name="slotTime"
              value={formData.slotTime || ""}
              onChange={handleChange}
              className="w-full border border-purple-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
            />
          </div>

          {/* Payment Status */}
          <div>
            <label className="block text-sm font-medium text-purple-800 mb-1">
              Payment Status
            </label>
            <select
              name="paymentStatus"
              value={formData.paymentStatus || "unpaid"}
              onChange={handleChange}
              className="w-full border border-purple-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
            >
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-purple-800 mb-1">
              Appointment Status
            </label>
            <select
              name="status"
              value={formData.status || "pending"}
              onChange={handleChange}
              className="w-full border border-purple-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-300 focus:border-purple-400"
            >
              <option value="pending">Pending</option>
              <option value="checked-in">Checked-in</option>
              <option value="in-progress">In-progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end mt-6 gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

// -------------------------
// Main Appointment List
// -------------------------
const AppointmentsList = () => {
  const {
    token,
    backendUrl,
    loading,
    appointments,
    fetchAppointments,
  } = useContext(AdminContext);

  const [filterDoctor, setFilterDoctor] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, [backendUrl, token]);

  const formatDate = (dateString) => dateString.replace(/_/g, "/");

  const doctorList = [
    ...new Set(appointments.map((a) => a.docData?.name || "Unknown")),
  ];

  const filteredAppointments = appointments.filter((appointment) => {
    if (appointment.status === "cancelled") return false;
    if (filterDoctor !== "all" && appointment.docData?.name !== filterDoctor)
      return false;
    if (filterStatus === "active" && appointment.status !== "pending")
      return false;
    if (filterStatus === "completed" && appointment.status !== "completed")
      return false;
    return true;
  });

  const handleEdit = (appointment) => {
    setSelectedAppointment(appointment);
    setEditModalOpen(true);
  };

  const handleSave = async (updatedData) => {
    try {
      const res = await fetch(
        `${backendUrl}/api/admin/update-appointment/${updatedData._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            token,
          },
          body: JSON.stringify(updatedData),
        }
      );
      const data = await res.json();
      if (data.success) {
        fetchAppointments();
        setEditModalOpen(false);
      } else {
        alert(data.message || "Update failed");
      }
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  if (loading) {
    return (
      <div className="w-full p-8 text-center text-purple-500">
        Loading appointments...
      </div>
    );
  }

  return (
    <div className="w-full p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-purple-900">
          🏥 Front Desk Appointments
        </h2>
        <div className="flex gap-3">
          <select
            value={filterDoctor}
            onChange={(e) => setFilterDoctor(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm text-purple-700 bg-purple-50 focus:ring-2 focus:ring-purple-400"
          >
            <option value="all">All Doctors</option>
            {doctorList.map((doc, idx) => (
              <option key={idx} value={doc}>
                {doc}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm text-purple-700 bg-purple-50 focus:ring-2 focus:ring-purple-400"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* List */}
      {filteredAppointments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredAppointments.map((appointment, index) => {
            const doctor = appointment.docData || {};

            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-purple-200 shadow-md hover:shadow-lg hover:scale-[1.01] transition-all duration-300 flex flex-col"
              >
                {/* Header */}
                <div className="p-4 border-b bg-purple-50 rounded-t-2xl flex justify-between items-center">
                  <span className="text-sm font-medium text-purple-700">
                    Queue #{appointment.queueNumber}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-semibold ${
                        appointment.status === "completed"
                          ? "bg-purple-200 text-purple-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {appointment.status}
                    </span>
                    <button
                      onClick={() => handleEdit(appointment)}
                      className="text-purple-600 hover:text-purple-800"
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1">
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold text-purple-900 flex items-center gap-2">
                      <User size={18} className="text-purple-500" />
                      {appointment.patientName}
                    </h3>
                    <p className="text-sm text-purple-600">Patient</p>
                  </div>

                  {/* Doctor */}
                  <div className="bg-purple-50 rounded-lg p-4 mb-5">
                    <p className="text-sm font-bold text-purple-800 flex items-center gap-2">
                      <Stethoscope size={16} />
                      Dr. {doctor.name || "Unknown"}
                    </p>
                    <p className="text-xs text-purple-600">
                      {doctor.speciality || "Specialist"}
                    </p>
                  </div>

                  {/* Date / Time */}
                  <div className="grid grid-cols-2 gap-4 text-sm mb-5">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-purple-500" />
                      <div>
                        <p className="text-purple-600">Date</p>
                        <p className="font-medium text-purple-900">
                          {formatDate(appointment.slotDate || "N/A")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-purple-500" />
                      <div>
                        <p className="text-purple-600">Time</p>
                        <p className="font-medium text-purple-900">
                          {appointment.slotTime || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payment */}
                  <div className="flex justify-between items-center text-sm border-t pt-4">
                    <p>
                      <span className="text-purple-600">Payment: </span>
                      <span
                        className={`font-semibold ${
                          appointment.paymentStatus === "paid"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {appointment.paymentStatus === "paid"
                          ? "Paid"
                          : "Pending"}
                      </span>
                    </p>
                    <span className="font-bold text-purple-900">
                      ₹{appointment.amount || doctor.fees}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-4 border-t flex gap-3">
                  <button
                    onClick={async () => {
                      if (
                        !window.confirm(
                          "Are you sure you want to cancel this appointment?"
                        )
                      )
                        return;

                      try {
                        await axios.delete(
                          `${backendUrl}/api/admin/delete-appointment/${appointment._id}`,
                          { headers: { token } }
                        );
                        fetchAppointments();
                      } catch (err) {
                        console.error(err);
                        alert("Failed to cancel appointment");
                      }
                    }}
                    className="flex-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                  >
                    Cancel
                  </button>
                  {appointment.status !== "completed" && (
                    <button
                      onClick={() =>
                        handleSave({
                          ...appointment,
                          status: "completed",
                        })
                      }
                      className="flex-1 bg-green-50 text-green-600 px-3 py-2 rounded-lg hover:bg-green-100 transition text-sm font-medium"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-10 text-center shadow-sm">
          <p className="text-purple-500 text-lg">No appointments found</p>
        </div>
      )}

      {/* Edit Modal */}
      <AppointmentEditModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        appointment={selectedAppointment}
        onSave={handleSave}
      />
    </div>
  );
};

export default AppointmentsList;
