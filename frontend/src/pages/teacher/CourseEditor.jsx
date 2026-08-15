import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DashboardHeader from '../../components/DashboardHeader';
import Alert from '../../components/Alert';
import LoadingSpinner from '../../components/LoadingSpinner';
import { courseService } from '../../services/api';
import { Save, ArrowLeft, Image, BookOpen, Layers } from 'lucide-react';

const categories = ['Web Development', 'Data Science', 'Design', 'Mobile Development', 'Computer Science', 'Cybersecurity', 'Cloud Computing'];
const levels = ['Beginner', 'Intermediate', 'Advanced'];

const CourseEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    price: 0,
    level: 'Beginner',
    duration: '4 Weeks',
    published: true
  });

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (isEditing) {
      fetchCourseData();
    }
  }, [id]);

  const fetchCourseData = async () => {
    try {
      const res = await courseService.getCourseById(id);
      if (res.data?.success) {
        const c = res.data.data;
        setFormData({
          title: c.title || '',
          description: c.description || '',
          category: c.category || 'Web Development',
          thumbnail: c.thumbnail || '',
          price: c.price || 0,
          level: c.level || 'Beginner',
          duration: c.duration || '4 Weeks',
          published: c.published !== undefined ? c.published : true
        });
      }
    } catch (err) {
      console.error('Error fetching course:', err);
      setAlert({ type: 'error', message: 'Could not load course details for editing.' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.category) {
      setAlert({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    setSaving(true);
    setAlert(null);

    try {
      if (isEditing) {
        const res = await courseService.updateCourse(id, formData);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Course updated successfully!' });
          setTimeout(() => navigate('/teacher/courses'), 1000);
        }
      } else {
        const res = await courseService.createCourse(formData);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'Course created successfully! Now you can add lessons.' });
          setTimeout(() => navigate(`/teacher/lessons/${res.data.data._id}`), 1200);
        }
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save course. Please try again.'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading course editor..." />;
  }

  return (
    <div>
      <DashboardHeader
        title={isEditing ? 'Edit Course Curriculum' : 'Create New Course'}
        subtitle={isEditing ? 'Update your course details and syllabus settings.' : 'Fill in the course basics, thumbnail, pricing, and category to publish.'}
        actions={
          <Link to="/teacher/courses" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} /> Back to Courses
          </Link>
        }
      />

      <div className="dashboard-content" style={{ maxWidth: '850px', margin: '0 auto' }}>
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Course Title *</label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Master Full-Stack Web Development"
                value={formData.title}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Course Description *</label>
              <textarea
                name="description"
                rows="4"
                placeholder="Provide an engaging overview of syllabus, prerequisites, and learning outcomes..."
                value={formData.description}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Difficulty Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  className="form-select"
                >
                  {levels.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Price ($ USD) - Set 0 for Free</label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Estimated Duration</label>
                <input
                  type="text"
                  name="duration"
                  placeholder="e.g. 6 Weeks or 20 Hours"
                  value={formData.duration}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Course Thumbnail URL</label>
              <input
                type="url"
                name="thumbnail"
                placeholder="https://images.unsplash.com/..."
                value={formData.thumbnail}
                onChange={handleChange}
                className="form-control"
              />
              {formData.thumbnail && (
                <div style={{ marginTop: '0.75rem' }}>
                  <img
                    src={formData.thumbnail}
                    alt="Preview"
                    style={{ width: '180px', height: '110px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                  />
                </div>
              )}
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1rem' }}>
              <input
                type="checkbox"
                id="published"
                name="published"
                checked={formData.published}
                onChange={handleChange}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <label htmlFor="published" style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }}>
                Publish Course (Make publicly visible in course catalog)
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem', borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem' }}>
              <Link to="/teacher/courses" className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
                style={{ display: 'flex', gap: '0.5rem' }}
              >
                <Save size={18} /> {saving ? 'Saving...' : isEditing ? 'Save Course' : 'Create & Proceed to Lessons'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CourseEditor;
