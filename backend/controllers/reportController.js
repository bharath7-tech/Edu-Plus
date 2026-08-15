const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Certificate = require('../models/Certificate');

// @desc    Get Admin Dashboard Stats & Chart Data
// @route   GET /api/reports/admin
// @access  Private/Admin
const getAdminStats = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalCourses = await Course.countDocuments();
    const totalEnrollments = await Enrollment.countDocuments();
    const totalAssignments = await Assignment.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    const totalCertificates = await Certificate.countDocuments();

    // Category distribution for charts
    const categoryAggregation = await Course.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Monthly enrollment trends (last 6 months)
    const monthlyEnrollments = await Enrollment.aggregate([
      {
        $group: {
          _id: {
            month: { $month: '$enrolledAt' },
            year: { $year: '$enrolledAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 }
    ]);

    // Recent 5 enrollments
    const recentEnrollments = await Enrollment.find()
      .populate('student', 'name email profileImage')
      .populate('course', 'title category thumbnail')
      .sort({ enrolledAt: -1 })
      .limit(5);

    // Recent 5 registered users
    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalStudents,
          totalTeachers,
          totalCourses,
          totalEnrollments,
          totalAssignments,
          totalQuizzes,
          totalCertificates
        },
        categoryDistribution: categoryAggregation.map((c) => ({
          category: c._id || 'Other',
          count: c.count
        })),
        monthlyTrends: monthlyEnrollments,
        recentEnrollments,
        recentUsers
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Teacher Dashboard Stats & Chart Data
// @route   GET /api/reports/teacher
// @access  Private/Teacher
const getTeacherStats = async (req, res, next) => {
  try {
    const teacherId = req.user._id;

    // Teacher's courses
    const teacherCourses = await Course.find({ teacher: teacherId });
    const courseIds = teacherCourses.map((c) => c._id);

    const totalCourses = teacherCourses.length;

    // Total enrollments in teacher courses
    const totalStudents = await Enrollment.countDocuments({
      course: { $in: courseIds }
    });

    const totalAssignments = await Assignment.countDocuments({
      course: { $in: courseIds }
    });

    const totalQuizzes = await Quiz.countDocuments({
      course: { $in: courseIds }
    });

    // Submissions pending grading
    const teacherAssignments = await Assignment.find({ course: { $in: courseIds } });
    const assignmentIds = teacherAssignments.map((a) => a._id);
    const pendingGradingCount = await Submission.countDocuments({
      assignment: { $in: assignmentIds },
      status: 'submitted'
    });

    // Students per course chart data
    const studentsPerCourse = await Promise.all(
      teacherCourses.map(async (c) => {
        const count = await Enrollment.countDocuments({ course: c._id });
        return {
          courseTitle: c.title,
          studentCount: count
        };
      })
    );

    // Recent enrollments in teacher's courses
    const recentEnrollments = await Enrollment.find({ course: { $in: courseIds } })
      .populate('student', 'name email profileImage')
      .populate('course', 'title category')
      .sort({ enrolledAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalCourses,
          totalStudents,
          totalAssignments,
          totalQuizzes,
          pendingGradingCount
        },
        studentsPerCourse,
        recentEnrollments
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Student Dashboard Stats & Quick Info
// @route   GET /api/reports/student
// @access  Private/Student
const getStudentStats = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const totalEnrolled = await Enrollment.countDocuments({ student: studentId });
    const completedCourses = await Enrollment.countDocuments({
      student: studentId,
      completed: true
    });

    // Quiz score average
    const quizResults = await QuizResult.find({ student: studentId });
    const totalQuizScore = quizResults.reduce((acc, r) => acc + (r.percentage || 0), 0);
    const avgQuizScore = quizResults.length > 0 ? Math.round(totalQuizScore / quizResults.length) : 0;

    // Enrolled course IDs
    const enrollments = await Enrollment.find({ student: studentId }).select('course');
    const courseIds = enrollments.map((e) => e.course);

    // Total assignments in enrolled courses
    const totalAssignments = await Assignment.countDocuments({ course: { $in: courseIds } });
    const submittedAssignments = await Submission.countDocuments({ student: studentId });
    const pendingAssignments = Math.max(0, totalAssignments - submittedAssignments);

    // Upcoming assignments (dueDate >= now)
    const upcomingAssignments = await Assignment.find({
      course: { $in: courseIds },
      dueDate: { $gte: new Date() }
    })
      .populate('course', 'title')
      .sort({ dueDate: 1 })
      .limit(4);

    // Recent quiz results
    const recentQuizResults = await QuizResult.find({ student: studentId })
      .populate('quiz', 'title totalMarks')
      .populate('course', 'title')
      .sort({ completedAt: -1 })
      .limit(4);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalEnrolled,
          completedCourses,
          avgQuizScore,
          pendingAssignments,
          quizzesTaken: quizResults.length
        },
        upcomingAssignments,
        recentQuizResults
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getTeacherStats,
  getStudentStats
};
