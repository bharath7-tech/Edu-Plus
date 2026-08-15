import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import CourseCard from '../../components/CourseCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { enrollmentService } from '../../services/api';
import { BookOpen, Compass, PlayCircle } from 'lucide-react';

const MyEnrolledCourses = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const res = await enrollmentService.getMyEnrollments();
      if (res.data?.success) {
        setEnrollments(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch enrollments:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your enrolled courses..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="My Enrolled Courses"
        subtitle="Manage your learning journey, resume coursework, and track progress."
        actions={
          <Link to="/courses" className="btn btn-outline btn-sm">
            <Compass size={16} /> Browse New Courses
          </Link>
        }
      />

      <div className="dashboard-content">
        {enrollments.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={28} />}
            title="You are not enrolled in any courses"
            description="Explore our wide variety of courses in Web Development, Data Science, and UI/UX Design to start learning today."
            action={
              <Link to="/courses" className="btn btn-primary btn-sm">
                Explore Course Catalog
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-3">
            {enrollments.map((item) => {
              const course = item.course;
              if (!course) return null;
              const progress = item.progressDetails?.percentage || item.progress || 0;

              return (
                <CourseCard
                  key={item._id}
                  course={course}
                  isEnrolled={true}
                  progress={progress}
                  customAction={
                    <Link to={`/student/learn/${course._id}`} className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: '0.5rem' }}>
                      <PlayCircle size={16} /> {progress === 100 ? 'Review Course' : 'Resume Learning'}
                    </Link>
                  }
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEnrolledCourses;
