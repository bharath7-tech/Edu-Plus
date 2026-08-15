const Progress = require('../models/Progress');
const Enrollment = require('../models/Enrollment');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');
const Notification = require('../models/Notification');

// @desc    Get progress for a course by current student
// @route   GET /api/progress/course/:courseId
// @access  Private/Student
const getProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    let progress = await Progress.findOne({
      student: req.user._id,
      course: courseId
    }).populate('completedLessons', '_id title order');

    if (!progress) {
      // Create if doesn't exist yet
      progress = await Progress.create({
        student: req.user._id,
        course: courseId,
        completedLessons: [],
        percentage: 0,
        lastAccessed: new Date()
      });
    } else {
      // Update last accessed
      progress.lastAccessed = new Date();
      await progress.save();
    }

    res.status(200).json({
      success: true,
      data: progress
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle lesson completion (mark complete / unmark)
// @route   POST /api/progress/toggle-lesson
// @access  Private/Student
const toggleLessonComplete = async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.body;

    if (!courseId || !lessonId) {
      return res.status(400).json({
        success: false,
        message: 'Course ID and Lesson ID are required'
      });
    }

    const course = await Course.findById(courseId).populate('teacher', 'name');
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const totalLessonsCount = await Lesson.countDocuments({ course: courseId });

    let progress = await Progress.findOne({
      student: req.user._id,
      course: courseId
    });

    if (!progress) {
      progress = new Progress({
        student: req.user._id,
        course: courseId,
        completedLessons: [],
        percentage: 0
      });
    }

    // Check if lesson is already marked completed
    const lessonIndex = progress.completedLessons.findIndex(
      (id) => id.toString() === lessonId.toString()
    );

    let isNowCompleted = false;
    if (lessonIndex > -1) {
      // Unmark completed
      progress.completedLessons.splice(lessonIndex, 1);
      isNowCompleted = false;
    } else {
      // Mark completed
      progress.completedLessons.push(lessonId);
      isNowCompleted = true;
    }

    // Calculate percentage
    const completedCount = progress.completedLessons.length;
    const percentage = totalLessonsCount > 0
      ? Math.min(100, Math.round((completedCount / totalLessonsCount) * 100))
      : 0;

    progress.percentage = percentage;
    progress.lastAccessed = new Date();
    await progress.save();

    // Update Enrollment
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId
    });

    let certificateCreated = null;

    if (enrollment) {
      enrollment.progress = percentage;
      if (percentage === 100) {
        enrollment.completed = true;
        enrollment.completedAt = enrollment.completedAt || new Date();

        // Auto-generate Certificate if not exists
        let cert = await Certificate.findOne({
          student: req.user._id,
          course: courseId
        });

        if (!cert) {
          const certCode = `LMS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
          cert = await Certificate.create({
            student: req.user._id,
            course: courseId,
            certificateId: certCode,
            issueDate: new Date(),
            completionPercentage: 100,
            instructorName: course.teacher ? course.teacher.name : 'LMS Instructor'
          });

          // Notification for course completion
          await Notification.create({
            user: req.user._id,
            title: '🏆 Course Completed! Certificate Earned!',
            message: `Congratulations on completing "${course.title}". Your certificate is ready to view & download!`,
            type: 'certificate',
            link: `/student/certificates`
          });
        }
        certificateCreated = cert;
      } else {
        enrollment.completed = false;
      }
      await enrollment.save();
    }

    res.status(200).json({
      success: true,
      message: isNowCompleted ? 'Lesson marked as completed' : 'Lesson marked as incomplete',
      data: {
        completedLessons: progress.completedLessons,
        percentage,
        isCompleted: isNowCompleted,
        courseCompleted: percentage === 100,
        certificate: certificateCreated
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProgress,
  toggleLessonComplete
};
