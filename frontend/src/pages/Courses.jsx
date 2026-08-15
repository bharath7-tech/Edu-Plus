import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { courseService } from '../services/api';
import { Search, Filter, SlidersHorizontal, BookOpen } from 'lucide-react';

const categories = ['All', 'Web Development', 'Data Science', 'Design', 'Mobile Development', 'Computer Science'];
const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const Courses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(initialCategory);
  const [level, setLevel] = useState('All');
  const [priceType, setPriceType] = useState('all');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    fetchCourses();
  }, [category, level, priceType, sort]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = {
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        level: level !== 'All' ? level : undefined,
        priceType: priceType !== 'all' ? priceType : undefined,
        sort
      };

      const res = await courseService.getCourses(params);
      if (res.data?.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  return (
    <div className="app-layout">
      <Navbar />

      {/* Hero Header */}
      <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-color)', padding: '3.5rem 1.5rem 2.5rem' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>CATALOG DIRECTORY</span>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Explore Academic Courses
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '650px', fontSize: '1rem' }}>
            Browse through our verified collection of university and industry-standard courses. Filter by category, difficulty level, or search by keyword.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            style={{
              marginTop: '1.75rem',
              display: 'flex',
              gap: '0.75rem',
              maxWidth: '600px'
            }}
          >
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={18}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                placeholder="Search by course title, keywords, or topics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2.5rem 1.5rem', width: '100%' }}>
        {/* Filters Bar */}
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            marginBottom: '2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}
        >
          {/* Category Filter Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', marginRight: '0.5rem' }}>
              Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Secondary Dropdown Filters */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              borderTop: '1px solid var(--border-light)',
              paddingTop: '1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              {/* Level Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Level:</span>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="form-select"
                  style={{ width: 'auto', padding: '0.375rem 2rem 0.375rem 0.75rem', fontSize: '0.875rem' }}
                >
                  {levels.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              {/* Price Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Price:</span>
                <select
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value)}
                  className="form-select"
                  style={{ width: 'auto', padding: '0.375rem 2rem 0.375rem 0.75rem', fontSize: '0.875rem' }}
                >
                  <option value="all">All Prices</option>
                  <option value="free">Free Only</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>

            {/* Sort Order */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Sort By:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="form-select"
                style={{ width: 'auto', padding: '0.375rem 2rem 0.375rem 0.75rem', fontSize: '0.875rem' }}
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="title">Course Title (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <LoadingSpinner message="Searching courses..." />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={28} />}
            title="No courses found"
            description="Try changing your search keywords or resetting your category/level filters."
            action={
              <button
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                  setLevel('All');
                  setPriceType('all');
                }}
                className="btn btn-primary btn-sm"
              >
                Reset All Filters
              </button>
            }
          />
        ) : (
          <div>
            <div style={{ marginBottom: '1.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Showing {courses.length} courses
            </div>
            <div className="grid grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Courses;
