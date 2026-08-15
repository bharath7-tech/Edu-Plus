const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const Enrollment = require('../models/Enrollment');

// @desc    Get all certificates earned by current student
// @route   GET /api/certificates/my-certificates
// @access  Private/Student
const getMyCertificates = async (req, res, next) => {
  try {
    const certificates = await Certificate.find({ student: req.user._id })
      .populate({
        path: 'course',
        select: 'title category thumbnail duration teacher',
        populate: { path: 'teacher', select: 'name email' }
      })
      .sort({ issueDate: -1 });

    res.status(200).json({
      success: true,
      count: certificates.length,
      data: certificates
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single certificate by Mongo ID
// @route   GET /api/certificates/:id
// @access  Public / Private
const getCertificateById = async (req, res, next) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('student', 'name email profileImage')
      .populate({
        path: 'course',
        select: 'title category duration teacher thumbnail',
        populate: { path: 'teacher', select: 'name' }
      });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Public verification of certificate by certificateId (e.g. LMS-XXXX)
// @route   GET /api/certificates/verify/:certificateId
// @access  Public
const verifyCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId.toUpperCase()
    })
      .populate('student', 'name email')
      .populate({
        path: 'course',
        select: 'title category duration teacher',
        populate: { path: 'teacher', select: 'name' }
      });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: 'Invalid certificate ID. No record found.'
      });
    }

    res.status(200).json({
      success: true,
      valid: true,
      message: 'Certificate is authentic and verified.',
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate or retrieve certificate for 100% completed course
// @route   POST /api/certificates/generate/:courseId
// @access  Private/Student
const generateCertificate = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    // Verify course exists
    const course = await Course.findById(courseId).populate('teacher', 'name');
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check existing certificate
    let certificate = await Certificate.findOne({
      student: req.user._id,
      course: courseId
    }).populate('student', 'name email').populate('course', 'title category');

    if (certificate) {
      return res.status(200).json({
        success: true,
        message: 'Certificate already generated',
        data: certificate
      });
    }

    // Verify student has 100% progress
    const progress = await Progress.findOne({
      student: req.user._id,
      course: courseId
    });

    if (!progress || progress.percentage < 100) {
      return res.status(400).json({
        success: false,
        message: `Course not completed yet (${progress ? progress.percentage : 0}%). Complete all lessons to claim your certificate.`
      });
    }

    const certCode = `LMS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    certificate = await Certificate.create({
      student: req.user._id,
      course: courseId,
      certificateId: certCode,
      issueDate: new Date(),
      completionPercentage: 100,
      instructorName: course.teacher ? course.teacher.name : 'LMS Lead Instructor'
    });

    const populatedCert = await Certificate.findById(certificate._id)
      .populate('student', 'name email')
      .populate('course', 'title category');

    res.status(201).json({
      success: true,
      message: 'Certificate issued successfully!',
      data: populatedCert
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyCertificates,
  getCertificateById,
  verifyCertificate,
  generateCertificate
};
