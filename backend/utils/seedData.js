const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: __dirname + '/../.env' });

const User = require('../models/User');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Notification = require('../models/Notification');
const Certificate = require('../models/Certificate');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/LMSDB');
    console.log('MongoDB Connected for Seeding...');
  } catch (err) {
    console.error('Database connection error during seeding:', err.message);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Course.deleteMany({});
    await Lesson.deleteMany({});
    await Enrollment.deleteMany({});
    await Progress.deleteMany({});
    await Assignment.deleteMany({});
    await Submission.deleteMany({});
    await Quiz.deleteMany({});
    await QuizResult.deleteMany({});
    await Notification.deleteMany({});
    await Certificate.deleteMany({});

    console.log('Seeding Users...');
    // Create pre-hashed passwords
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const teacherPassword = await bcrypt.hash('Teacher@123', salt);
    const studentPassword = await bcrypt.hash('Student@123', salt);

    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@lms.com',
      password: adminPassword,
      role: 'admin',
      phone: '+1 (555) 019-2834',
      bio: 'LMS Platform Administrator managing platform integrity, user roles, and academic operations.',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80'
    });

    const teacher = await User.create({
      name: 'Dr. Alan Turing',
      email: 'teacher@lms.com',
      password: teacherPassword,
      role: 'teacher',
      phone: '+1 (555) 018-9922',
      bio: 'Senior Computer Science Professor & Full-Stack Architect with 12+ years of industry and academic teaching experience.',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'
    });

    const teacher2 = await User.create({
      name: 'Prof. Sarah Jenkins',
      email: 'sarah.instructor@lms.com',
      password: teacherPassword,
      role: 'teacher',
      phone: '+1 (555) 014-4321',
      bio: 'Lead Data Scientist & UI/UX Specialist with expertise in Python, Machine Learning, and Modern Web Systems.',
      profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80'
    });

    const student = await User.create({
      name: 'Alex Johnson',
      email: 'student@lms.com',
      password: studentPassword,
      role: 'student',
      phone: '+1 (555) 012-7788',
      bio: 'Computer Science undergraduate student passionate about web engineering and modern software architectures.',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&h=200&q=80'
    });

    const student2 = await User.create({
      name: 'Emily Davis',
      email: 'emily.student@lms.com',
      password: studentPassword,
      role: 'student',
      phone: '+1 (555) 017-3344',
      bio: 'Aspiring Software Developer studying full-stack engineering.',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80'
    });

    console.log('Seeding Courses...');
    const course1 = await Course.create({
      title: 'Full-Stack MERN Architecture & Cloud Deployment',
      description: 'Master MongoDB, Express.js, React, and Node.js from ground up. Build production-ready scalable web applications, RESTful APIs, JWT authentication, and modern dashboard UIs.',
      category: 'Web Development',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
      teacher: teacher._id,
      price: 0,
      level: 'Intermediate',
      duration: '6 Weeks',
      published: true
    });

    const course2 = await Course.create({
      title: 'Python for Data Science & Machine Learning Bootcamp',
      description: 'Comprehensive Python programming guide covering NumPy, Pandas, Matplotlib, Scikit-Learn, data visualization, and predictive machine learning models.',
      category: 'Data Science',
      thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
      teacher: teacher2._id,
      price: 49,
      level: 'Beginner',
      duration: '8 Weeks',
      published: true
    });

    const course3 = await Course.create({
      title: 'Modern UI/UX Design Systems with Figma',
      description: 'Learn wireframing, high-fidelity prototyping, design tokens, color theory, typography, micro-interactions, and developer handoff workflows.',
      category: 'Design',
      thumbnail: 'https://images.unsplash.com/photo-1581291518655-9523c932deda?auto=format&fit=crop&w=800&q=80',
      teacher: teacher2._id,
      price: 29,
      level: 'Beginner',
      duration: '4 Weeks',
      published: true
    });

    const course4 = await Course.create({
      title: 'Mobile App Development with React Native & Expo',
      description: 'Build native iOS and Android applications with a single React codebase. Learn navigation, animations, offline persistence, and native device APIs.',
      category: 'Mobile Development',
      thumbnail: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=800&q=80',
      teacher: teacher._id,
      price: 79,
      level: 'Advanced',
      duration: '10 Weeks',
      published: true
    });

    console.log('Seeding Lessons...');
    const lesson1_1 = await Lesson.create({
      course: course1._id,
      title: '1. Introduction to MERN Stack Architecture',
      description: 'Overview of client-server architecture, Single Page Applications (SPAs), MongoDB document model, and Node.js event loop.',
      videoUrl: 'https://www.youtube.com/watch?v=7CqJlxBYj-M',
      documentUrl: 'https://react.dev/learn',
      duration: '18 mins',
      order: 1
    });

    const lesson1_2 = await Lesson.create({
      course: course1._id,
      title: '2. Express.js REST API Design & Middleware',
      description: 'Creating robust Express routers, controllers, centralized error handling, and CORS configuration.',
      videoUrl: 'https://www.youtube.com/watch?v=SccSCuHhOw0',
      documentUrl: 'https://expressjs.com/en/guide/routing.html',
      duration: '24 mins',
      order: 2
    });

    const lesson1_3 = await Lesson.create({
      course: course1._id,
      title: '3. MongoDB Schema Modeling with Mongoose',
      description: 'Defining Schemas, compound indexes, virtual populate, pre/post middleware hooks, and validation rules.',
      videoUrl: 'https://www.youtube.com/watch?v=DZBGEExL2LU',
      documentUrl: 'https://mongoosejs.com/docs/guide.html',
      duration: '22 mins',
      order: 3
    });

    const lesson1_4 = await Lesson.create({
      course: course1._id,
      title: '4. JWT Authentication & Role-Based Authorization',
      description: 'Securing endpoints with JSON Web Tokens, password hashing with bcryptjs, and role authorization middlewares.',
      videoUrl: 'https://www.youtube.com/watch?v=mbsmsi7l3r4',
      documentUrl: 'https://jwt.io/introduction',
      duration: '30 mins',
      order: 4
    });

    // Course 2 Lessons
    await Lesson.create([
      {
        course: course2._id,
        title: '1. Python Fundamentals & Environment Setup',
        description: 'Variables, data structures, list comprehensions, lambda functions, and virtual environments.',
        videoUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
        duration: '25 mins',
        order: 1
      },
      {
        course: course2._id,
        title: '2. Data Analysis with NumPy & Pandas',
        description: 'Multi-dimensional arrays, DataFrame filtering, data cleaning, and aggregation operations.',
        videoUrl: 'https://www.youtube.com/watch?v=vmEHCJofslg',
        duration: '35 mins',
        order: 2
      }
    ]);

    console.log('Seeding Assignments...');
    const assignment1 = await Assignment.create({
      course: course1._id,
      teacher: teacher._id,
      title: 'Assignment 1: REST API with Authentication',
      description: 'Implement a secure Express.js API with User registration, login with JWT tokens, password hashing with bcryptjs, and a protected endpoint /api/profile. Submit your GitHub repository link or code zip.',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      totalMarks: 100
    });

    const assignment2 = await Assignment.create({
      course: course1._id,
      teacher: teacher._id,
      title: 'Assignment 2: MongoDB Schema & Mongoose Virtuals',
      description: 'Design a database schema for an e-commerce catalog featuring Categories, Products, and Reviews with virtual populate and index optimizations.',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      totalMarks: 100
    });

    console.log('Seeding Quizzes...');
    const quiz1 = await Quiz.create({
      course: course1._id,
      teacher: teacher._id,
      title: 'MERN Stack Core Concepts Quiz',
      description: 'Test your understanding of React lifecycle, Express routing, JWT tokens, and MongoDB indexes.',
      timeLimitMinutes: 15,
      questions: [
        {
          questionText: 'Which HTTP method is idempotent and typically used to completely replace a resource?',
          options: ['POST', 'PUT', 'PATCH', 'DELETE'],
          correctAnswer: 1, // PUT
          marks: 5
        },
        {
          questionText: 'What is the primary purpose of salt in bcrypt password hashing?',
          options: [
            'To encrypt the password symmetrically',
            'To prevent rainbow table attacks by adding random data before hashing',
            'To shorten the length of the hashed string',
            'To allow password retrieval by administrators'
          ],
          correctAnswer: 1,
          marks: 5
        },
        {
          questionText: 'Where should JWT tokens typically be attached in authenticated HTTP requests?',
          options: [
            'In the URL query parameter ?token=...',
            'In the request body as { token: "..." }',
            'In the Authorization header as "Bearer <token>"',
            'In the User-Agent header'
          ],
          correctAnswer: 2,
          marks: 5
        },
        {
          questionText: 'In React, what hook is used to manage side effects such as data fetching or subscriptions?',
          options: ['useState', 'useContext', 'useEffect', 'useReducer'],
          correctAnswer: 2,
          marks: 5
        }
      ]
    });

    console.log('Seeding Enrollments & Progress...');
    // Enroll student in Course 1
    const enrollment1 = await Enrollment.create({
      student: student._id,
      course: course1._id,
      enrolledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      progress: 75,
      completed: false
    });

    // Enroll student in Course 2
    const enrollment2 = await Enrollment.create({
      student: student._id,
      course: course2._id,
      enrolledAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      progress: 100,
      completed: true,
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    });

    // Enroll student2 in Course 1
    await Enrollment.create({
      student: student2._id,
      course: course1._id,
      enrolledAt: new Date(),
      progress: 25,
      completed: false
    });

    // Progress record for student in Course 1 (3 out of 4 lessons completed = 75%)
    await Progress.create({
      student: student._id,
      course: course1._id,
      completedLessons: [lesson1_1._id, lesson1_2._id, lesson1_3._id],
      percentage: 75,
      lastAccessed: new Date()
    });

    // Progress record for student in Course 2 (100% completed)
    await Progress.create({
      student: student._id,
      course: course2._id,
      completedLessons: [],
      percentage: 100,
      lastAccessed: new Date()
    });

    console.log('Seeding Submissions...');
    await Submission.create({
      assignment: assignment1._id,
      student: student._id,
      fileUrl: 'https://github.com/alexjohnson/lms-mern-auth-demo',
      textContent: 'Implemented complete JWT auth middleware with bcryptjs salt rounds of 10 and refresh token cookies.',
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      marks: 95,
      feedback: 'Excellent work Alex! Clean code structure, comprehensive error handling, and robust JWT token verification.',
      status: 'graded'
    });

    console.log('Seeding Quiz Results...');
    await QuizResult.create({
      quiz: quiz1._id,
      course: course1._id,
      student: student._id,
      score: 20,
      totalMarks: 20,
      percentage: 100,
      answers: [
        {
          questionIndex: 0,
          questionText: 'Which HTTP method is idempotent and typically used to completely replace a resource?',
          selectedOption: 1,
          correctOption: 1,
          isCorrect: true,
          marksEarned: 5
        },
        {
          questionIndex: 1,
          questionText: 'What is the primary purpose of salt in bcrypt password hashing?',
          selectedOption: 1,
          correctOption: 1,
          isCorrect: true,
          marksEarned: 5
        },
        {
          questionIndex: 2,
          questionText: 'Where should JWT tokens typically be attached in authenticated HTTP requests?',
          selectedOption: 2,
          correctOption: 2,
          isCorrect: true,
          marksEarned: 5
        },
        {
          questionIndex: 3,
          questionText: 'In React, what hook is used to manage side effects such as data fetching or subscriptions?',
          selectedOption: 2,
          correctOption: 2,
          isCorrect: true,
          marksEarned: 5
        }
      ],
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    });

    console.log('Seeding Certificates...');
    const certCode = `LMS-CERT-${Date.now().toString(36).toUpperCase()}-MERN`;
    await Certificate.create({
      student: student._id,
      course: course2._id,
      certificateId: certCode,
      issueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      completionPercentage: 100,
      instructorName: 'Prof. Sarah Jenkins'
    });

    console.log('Seeding Notifications...');
    await Notification.create([
      {
        user: student._id,
        title: 'Welcome to LMS Portal 🎓',
        message: 'Your student account is active. Explore courses and start learning today.',
        type: 'system',
        link: '/courses',
        read: true
      },
      {
        user: student._id,
        title: 'Assignment Graded 🌟',
        message: 'Dr. Alan Turing graded your "Assignment 1: REST API with Authentication" - Score: 95/100.',
        type: 'assignment',
        link: '/student/assignments',
        read: false
      },
      {
        user: student._id,
        title: 'Certificate Issued! 🏆',
        message: 'Your certificate for "Python for Data Science & Machine Learning Bootcamp" is ready to download.',
        type: 'certificate',
        link: '/student/certificates',
        read: false
      },
      {
        user: teacher._id,
        title: 'New Student Enrollment',
        message: 'Alex Johnson enrolled in "Full-Stack MERN Architecture & Cloud Deployment".',
        type: 'course',
        link: '/teacher/courses',
        read: true
      }
    ]);

    console.log('----------------------------------------------------');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('----------------------------------------------------');
    console.log('Default Demo Accounts:');
    console.log('1. Admin:   admin@lms.com      | Password: Admin@123');
    console.log('2. Teacher: teacher@lms.com    | Password: Teacher@123');
    console.log('3. Student: student@lms.com    | Password: Student@123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedDatabase();
