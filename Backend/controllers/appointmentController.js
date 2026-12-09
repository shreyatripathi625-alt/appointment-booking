const Appointment = require('../models/Appointment');
const sendEmail = require('../utils/sendEmail');

// 1. Book New Appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot } = req.body;
    const patientId = req.user.userId; // Middleware se milega

    // Double-booking Check: Kya doctor ka ye slot pehle se booked hai?
    const existingBooking = await Appointment.findOne({
      doctor: doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existingBooking) {
      return res
        .status(400)
        .json({ message: 'This slot is already booked for the selected date.' });
    }

    const appointment = new Appointment({
      patient: patientId,
      doctor: doctorId,
      date,
      timeSlot,
    });

    await appointment.save();

    // Confirmation emails (email fail ho to bhi booking successful rehti hai)
    const booked = await Appointment.findById(appointment._id)
      .populate('patient', 'name email')
      .populate('doctor', 'name email');

    if (booked?.patient?.email) {
      sendEmail({
        to: booked.patient.email,
        toName: booked.patient.name,
        subject: 'Appointment request received - MediBook',
        html: `
          <h2>Hi ${booked.patient.name},</h2>
          <p>Your appointment request has been received.</p>
          <p><b>Doctor:</b> Dr. ${booked.doctor?.name}<br/>
          <b>Date:</b> ${date}<br/>
          <b>Time:</b> ${timeSlot}<br/>
          <b>Status:</b> Pending doctor's confirmation</p>
          <p>You can track the status on your dashboard once the doctor responds.</p>
          <p>Thank you for using MediBook.</p>
        `,
      });
    }

    if (booked?.doctor?.email) {
      sendEmail({
        to: booked.doctor.email,
        toName: booked.doctor.name,
        subject: 'New appointment request - MediBook',
        html: `
          <h2>Hi Dr. ${booked.doctor.name},</h2>
          <p>You have received a new appointment request.</p>
          <p><b>Patient:</b> ${booked.patient?.name}<br/>
          <b>Date:</b> ${date}<br/>
          <b>Time:</b> ${timeSlot}</p>
          <p>Please log in to your dashboard to confirm or decline it.</p>
        `,
      });
    }

    res
      .status(201)
      .json({ message: 'Appointment booked successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 2. Get User Appointments (Patient ya Doctor dono ke liye)
exports.getMyAppointments = async (req, res) => {
  try {
    const { userId, role } = req.user;
    let query = {};

    if (role === 'doctor') {
      query = { doctor: userId };
    } else {
      query = { patient: userId };
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email')
      .populate('doctor', 'name email');

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 3. Update Appointment Status (Confirmed / Cancelled) - sirf usi appointment ka doctor
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { userId, role } = req.user;

    if (!['confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (role !== 'doctor' || String(appointment.doctor) !== String(userId)) {
      return res
        .status(403)
        .json({ message: 'Only the assigned doctor can update this appointment' });
    }

    appointment.status = status;
    await appointment.save();

    // Patient ko email (fail ho to bhi status update ho chuka hota hai)
    const full = await Appointment.findById(appointment._id)
      .populate('patient', 'name email')
      .populate('doctor', 'name');

    if (full?.patient?.email) {
      const confirmed = status === 'confirmed';
      sendEmail({
        to: full.patient.email,
        toName: full.patient.name,
        subject: confirmed
          ? 'Your appointment is confirmed - MediBook'
          : 'Your appointment was declined - MediBook',
        html: `
          <h2>Hi ${full.patient.name},</h2>
          <p>${confirmed
            ? 'Good news! Your appointment has been confirmed.'
            : 'Sorry, the doctor could not accept your appointment request. You can book another slot.'}</p>
          <p><b>Doctor:</b> Dr. ${full.doctor?.name}<br/>
          <b>Date:</b> ${full.date}<br/>
          <b>Time:</b> ${full.timeSlot}<br/>
          <b>Status:</b> ${confirmed ? 'Confirmed' : 'Declined'}</p>
          <p>Thank you for using MediBook.</p>
        `,
      });
    }

    res.json({ message: `Appointment ${status}`, appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
