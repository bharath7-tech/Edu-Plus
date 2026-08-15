const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const Notification = require('../models/Notification');

// @desc    Enroll student in a course
// @route   POST /api/enrollments
// @access  Private/Student
const enrollCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required to enroll'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this course'
      });
    }

    // Create Enrollment
    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId,
      enrolledAt: new Date(),
      progress: 0,
      completed: false
    });

    // Create Initial Progress record
    await Progress.create({
      student: req.user._id,
      course: courseId,
      completedLessons: [],
      percentage: 0,
      lastAccessed: new Date()
    });

    // Send Welcome Notification to student
    await Notification.create({
      user: req.user._id,
      title: 'Enrolled Successfully! 🎉',
      message: `Welcome to "${course.title}". Start learning right away!`,
      type: 'course',
      link: `/student/learn/${course._id}`
    });

    // Send notification to course teacher
    await Notification.create({
      user: course.teacher,
      title: 'New Student Enrollment',
      message: `${req.user.name} has enrolled in your course "${course.title}".`,
      type: 'course',
      link: `/teacher/courses`
    });

    res.status(201).json({
      success: true,
      message: `Successfully enrolled in ${course.title}`,
      data: enrollment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all courses enrolled by current student
// @route   GET /api/enrollments/my-courses
// @access  Private/Student
const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: [
          { path: 'teacher', select: 'name email profileImage' },
          { path: 'lessons', select: '_id title duration order' }
        ]
      })
      .sort({ enrolledAt: -1 });

    // Attach current progress data
    const enrollmentsWithProgress = await Promise.all(
      enrollments.map(async (item) => {
        const itemObj = item.toObject();
        const progressDoc = await Progress.findOne({
          student: req.user._id,
          course: item.course ? item.course._id : null
        });

        itemObj.progressDetails = progressDoc || { percentage: 0, completedLessons: [] };
        return itemObj;
      })
    );

    res.status(200).json({
      success: true,
      count: enrollmentsWithProgress.length,
      data: enrollmentsWithProgress
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if current user is enrolled in course
// @route   GET /api/enrollments/check/:courseId
// @access  Private
const checkEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId
    });

    res.status(200).json({
      success: true,
      isEnrolled: !!enrollment,
      enrollment: enrollment || null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enrolled students for a specific course
// @route   GET /api/enrollments/course/:courseId
// @access  Private/Teacher, Admin
const getCourseEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email profileImage phone')
      .populate('course', 'title price')
      .sort({ enrolledAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all enrollments across system
// @route   GET /api/enrollments/admin/all
// @access  Private/Admin
const getAllEnrollmentsAdmin = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('student', 'name email profileImage phone')
      .populate({
        path: 'course',
        select: 'title category price thumbnail teacher',
        populate: { path: 'teacher', select: 'name email' }
      })
      .sort({ enrolledAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unenroll / Delete enrollment
// @route   DELETE /api/enrollments/:id
// @access  Private/Admin, Student
const deleteEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment record not found'
      });
    }

    if (
      req.user.role !== 'admin' &&
      enrollment.student.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this enrollment'
      });
    }

    await Progress.findOneAndDelete({
      student: enrollment.student,
      course: enrollment.course
    });

    await Enrollment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Enrollment removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  enrollCourse,
  getMyEnrollments,
  checkEnrollment,
  getCourseEnrollments,
  getAllEnrollmentsAdmin,
  deleteEnrollment
};
