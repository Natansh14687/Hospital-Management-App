import React, { useState, useContext, useEffect } from "react";
import axios from "axios";
import { AdminContext } from "../../store/store";
import { toast, ToastContainer } from "react-toastify";
import DatePicker from "react-datepicker";
import { 
  FaCalendarAlt, 
  FaClock, 
  FaUser, 
  FaUserMd, 
  FaDollarSign,
  FaStethoscope,
  FaGraduationCap,
  FaCheckCircle
} from "react-icons/fa";
import { MdDescription } from "react-icons/md";
import "react-toastify/dist/ReactToastify.css";
import "react-datepicker/dist/react-datepicker.css";

const BookAppointment = () => {
  const [patientName, setPatientName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const { token, backendUrl, fetchDoctors, doctors } = useContext(AdminContext);

  useEffect(() => {
    fetchDoctors();
  }, [backendUrl, token]);

  useEffect(() => {
    const availableDoctors = doctors.filter((doc) => doc.available);
    if (availableDoctors.length > 0 && !selectedDoctor) {
      setSelectedDoctor(availableDoctors[0]);
    }
  }, [doctors, selectedDoctor]);

  const generateSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 18; hour++) {
      for (let min of [0, 15, 30, 45]) {
        const time = `${hour.toString().padStart(2, "0")}:${min
          .toString()
          .padStart(2, "0")}`;
        slots.push(time);
      }
    }
    return slots;
  };

  const handleBook = async () => {
    if (!patientName || !description || !selectedDate || !selectedTime) {
      toast.error("⚠️ Please fill all fields and select date & time");
      return;
    }
    if (!selectedDoctor) {
      toast.error("⚠️ Please select a doctor");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${backendUrl}/api/admin/book-appointment`,
        {
          patientName,
          description,
          docId: selectedDoctor._id,
          slotDate: selectedDate.toISOString().split("T")[0],
          slotTime: selectedTime,
        },
        {
          headers: {
            token: token,
          },
        }
      );

      if (res.data.success) {
        setConfirmation(res.data);
        toast.success("✅ Appointment booked successfully!");

        // Reset form
        setPatientName("");
        setDescription("");
        setSelectedDate(null);
        setSelectedTime(null);
      } else {
        toast.error(`❌ ${res.data.message}`);
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Error booking appointment. Please try again.");
    }

    setLoading(false);
  };

  const availableDoctors = doctors.filter((doc) => doc.available);
  const slots = generateSlots();

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Header */}
  <div className="bg-white rounded-2xl shadow-lg border border-purple-50 p-8">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <FaCalendarAlt className="text-2xl text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Book New Appointment</h1>
            <p className="text-gray-600">Schedule a patient appointment with available doctors</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Doctor Selection Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-purple-50 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Select Doctor</h2>
          
          {/* Doctor Display */}
          {selectedDoctor ? (
            <div className="mb-6">
              <div className="bg-purple-50 rounded-xl p-6 mb-4">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {selectedDoctor.name?.split(' ').map(n => n[0]).join('') || 'DR'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{selectedDoctor.name}</h3>
                    <p className="text-purple-600 font-medium">{selectedDoctor.speciality}</p>
                  </div>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <FaClock className="text-gray-500" />
                    <span className="text-gray-600">Duration: 30 mins</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaDollarSign className="text-gray-500" />
                    <span className="text-gray-600">Fees: ₹{selectedDoctor.fees}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaGraduationCap className="text-gray-500" />
                    <span className="text-gray-600">{selectedDoctor.degree}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaStethoscope className="text-gray-500" />
                    <span className="text-gray-600">{selectedDoctor.experience} experience</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">Loading doctor info...</p>
          )}

          {/* Doctor Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Available Doctors</label>
            <select
              onChange={(e) =>
                setSelectedDoctor(
                  availableDoctors.find((doc) => doc._id === e.target.value)
                )
              }
              value={selectedDoctor?._id || ""}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
            >
              {availableDoctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  Dr. {doc.name} - {doc.speciality}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Appointment Form */}
  <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-purple-50 p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-8">Appointment Details</h2>

          <div className="space-y-6">
            {/* Patient Information */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-800 border-b border-purple-50 pb-2">Patient Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <span className="flex items-center space-x-2">
                    <FaUser className="text-purple-600" />
                    <span>Patient Name</span>
                    <span className="text-purple-500">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="Enter patient's full name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <span className="flex items-center space-x-2">
                    <MdDescription className="text-purple-600" />
                    <span>Health Concern</span>
                    <span className="text-red-500">*</span>
                  </span>
                </label>
                <textarea
                  placeholder="Describe the patient's health issue or reason for visit..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 h-24 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none resize-y"
                />
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 border-b border-red-50 pb-2 mb-4">Select Date</h3>
              <div className="flex items-center space-x-3 mb-4">
                <FaCalendarAlt className="text-purple-600" />
                <span className="text-sm font-medium text-gray-700">Appointment Date</span>
                <span className="text-red-500">*</span>
              </div>
              <DatePicker
                selected={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                minDate={new Date()}
                dateFormat="MMMM d, yyyy"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
                placeholderText="Choose appointment date"
              />
            </div>

            {/* Time Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 border-b border-red-50 pb-2 mb-4">Select Time</h3>
              <div className="flex items-center space-x-3 mb-4">
                <FaClock className="text-purple-600" />
                <span className="text-sm font-medium text-gray-700">Available Time Slots</span>
                <span className="text-red-500">*</span>
              </div>
              <div className="grid grid-cols-4 gap-3 max-h-48 overflow-y-auto">
                {slots.map((time) => (
                  <button
                    key={time}
                    type="button"
                    className={`p-3 rounded-lg border text-sm font-medium transition-all duration-200 ${
                      selectedTime === time
                        ? "bg-purple-600 text-white border-purple-600 shadow-md"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-purple-50 hover:border-purple-300"
                    }`}
                    onClick={() => setSelectedTime(time)}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Book Button */}
            <div className="pt-6 border-t border-red-50">
              <button
                onClick={handleBook}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Booking...</span>
                  </>
                ) : (
                  <>
                    <FaCalendarAlt />
                    <span>Book Appointment</span>
                  </>
                )}
              </button>
            </div>

            {/* Confirmation */}
            {confirmation && (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <FaCheckCircle className="text-purple-600 text-2xl" />
                  <h4 className="text-lg font-bold text-purple-800">Appointment Confirmed!</h4>
                </div>
                <div className="text-purple-700">
                  <p className="font-medium">Queue Number: <span className="font-bold text-xl">#{confirmation.queueNumber}</span></p>
                  <p className="text-sm mt-2">The patient has been successfully scheduled for the appointment.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;