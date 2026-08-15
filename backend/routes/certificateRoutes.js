const express = require('express');
const router = express.Router();
const {
  getMyCertificates,
  getCertificateById,
  verifyCertificate,
  generateCertificate
} = require('../controllers/certificateController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public verification
router.get('/verify/:certificateId', verifyCertificate);
router.get('/:id', getCertificateById);

// Protected routes
router.use(protect);
router.get('/student/my-certificates', authorize('student'), getMyCertificates);
router.post('/generate/:courseId', authorize('student'), generateCertificate);

module.exports = router;
