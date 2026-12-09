const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const { getAllDoctors, setDoctorVerified } = require('../controllers/adminController');

// Is file ke saare routes: pehle login check, phir admin check
router.use(verifyToken, adminOnly);

router.get('/doctors', getAllDoctors);
router.put('/doctors/:id/verify', setDoctorVerified);

module.exports = router;
