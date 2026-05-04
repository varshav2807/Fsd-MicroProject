const express = require('express');
const router = express.Router();
const { getAnalytics, getStaff, createStaff, deleteStaff, assignIssue, getStaffWorkload } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/analytics', protect, admin, getAnalytics);
router.get('/staff', protect, admin, getStaff);
router.get('/staff-workload', protect, admin, getStaffWorkload);

router.post('/staff', protect, admin, createStaff);
router.delete('/staff/:id', protect, admin, deleteStaff);

router.post('/assign-issue', protect, admin, assignIssue);

module.exports = router;
