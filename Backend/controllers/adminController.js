const DoctorProfile = require('../models/DoctorProfile');

// 1. Saare doctors ki list (verification check karne ke liye)
exports.getAllDoctors = async (req, res) => {
  try {
    const doctors = await DoctorProfile.find()
      .populate('user', 'name email')
      .sort({ isVerified: 1 }); // unverified pehle
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 2. Doctor ko verify ya unverify karna
exports.setDoctorVerified = async (req, res) => {
  try {
    const { id } = req.params;
    const { isVerified } = req.body;

    if (typeof isVerified !== 'boolean') {
      return res.status(400).json({ message: 'isVerified must be true or false' });
    }

    const profile = await DoctorProfile.findByIdAndUpdate(
      id,
      { isVerified },
      { new: true }
    ).populate('user', 'name email');

    if (!profile) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }

    res.json({ message: isVerified ? 'Doctor verified' : 'Verification removed', profile });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
