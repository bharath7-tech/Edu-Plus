import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/DashboardHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { userService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Users,
  UserPlus,
  Edit,
  Trash2,
  Shield,
  Search,
  CheckCircle2,
  Mail,
  Phone
} from 'lucide-react';

const ManageUsers = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    phone: '',
    bio: ''
  });
  const [saving, setSaving] = useState(false);

  // Change Role Modal State
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [userForRoleChange, setUserForRoleChange] = useState(null);
  const [newRole, setNewRole] = useState('student');
  const [updatingRole, setUpdatingRole] = useState(false);

  // Delete State
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userService.getUsers({
        search: search || undefined,
        role: roleFilter || undefined,
        limit: 50
      });
      if (res.data?.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setAlert({ type: 'error', message: 'Could not load users list.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'student',
      phone: '',
      bio: ''
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      phone: u.phone || '',
      bio: u.bio || ''
    });
    setModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      setAlert({ type: 'error', message: 'Name and email are required.' });
      return;
    }

    if (!editingUser && !formData.password) {
      setAlert({ type: 'error', message: 'Password is required for new user creation.' });
      return;
    }

    setSaving(true);
    try {
      if (editingUser) {
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        const res = await userService.updateUser(editingUser._id, payload);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'User updated successfully!' });
        }
      } else {
        const res = await userService.createUser(formData);
        if (res.data?.success) {
          setAlert({ type: 'success', message: 'New user created successfully!' });
        }
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save user.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenRoleModal = (u) => {
    setUserForRoleChange(u);
    setNewRole(u.role);
    setRoleModalOpen(true);
  };

  const handleSaveRoleChange = async () => {
    if (!userForRoleChange) return;
    setUpdatingRole(true);
    try {
      const res = await userService.changeRole(userForRoleChange._id, newRole);
      if (res.data?.success) {
        setAlert({ type: 'success', message: `User role changed to ${newRole}.` });
        setRoleModalOpen(false);
        fetchUsers();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update user role.'
      });
    } finally {
      setUpdatingRole(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      const res = await userService.deleteUser(userToDelete._id);
      if (res.data?.success) {
        setAlert({ type: 'success', message: 'User deleted from system.' });
        setUserToDelete(null);
        fetchUsers();
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete user.'
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading && users.length === 0) {
    return <LoadingSpinner fullScreen message="Loading users database..." />;
  }

  return (
    <div>
      <DashboardHeader
        title="User & Access Management"
        subtitle="View, create, edit, change roles, and manage permissions for all students, faculty, and administrators."
        actions={
          <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
            <UserPlus size={16} /> Add New User
          </button>
        }
      />

      <div className="dashboard-content">
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        {/* Filter and Search Bar */}
        <div
          className="card"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap'
          }}
        >
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search user by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control"
                style={{ paddingLeft: '2.25rem', padding: '0.45rem 0.75rem 0.45rem 2.25rem', fontSize: '0.875rem' }}
              />
            </div>
            <button type="submit" className="btn btn-secondary btn-sm">Search</button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Filter Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', padding: '0.35rem 2rem 0.35rem 0.75rem', fontSize: '0.875rem' }}
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        {users.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title="No users match your criteria"
            description="Try changing your search parameters or role filter."
          />
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>User Profile</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Registered On</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={u.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'}
                          alt={u.name}
                          style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`badge badge-${u.role === 'admin' ? 'danger' : u.role === 'teacher' ? 'primary' : 'success'}`}>
                        {u.role?.toUpperCase()}
                      </span>
                    </td>

                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      {u.phone || '—'}
                    </td>

                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                        <button
                          onClick={() => handleOpenRoleModal(u)}
                          className="btn btn-secondary btn-sm"
                          title="Change User Role"
                        >
                          <Shield size={14} /> Role
                        </button>

                        <button
                          onClick={() => handleOpenEdit(u)}
                          className="btn btn-outline btn-sm btn-icon"
                          title="Edit User"
                        >
                          <Edit size={15} />
                        </button>

                        {u._id !== currentUser?._id && (
                          <button
                            onClick={() => setUserToDelete(u)}
                            className="btn btn-danger btn-sm btn-icon"
                            title="Delete User"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setModalOpen(false)}
          title={editingUser ? `Edit User: ${editingUser.name}` : 'Create New User'}
          footer={
            <>
              <button onClick={() => setModalOpen(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSaveUser} disabled={saving} className="btn btn-primary">
                {saving ? 'Saving...' : 'Save User'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSaveUser}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="form-control"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">
                  {editingUser ? 'New Password (Leave blank to keep)' : 'Password *'}
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="form-control"
                  required={!editingUser}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assigned Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="form-select"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="form-control"
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Change Role Modal */}
      {roleModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setRoleModalOpen(false)}
          title={`Change Role: ${userForRoleChange?.name}`}
          footer={
            <>
              <button onClick={() => setRoleModalOpen(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSaveRoleChange} disabled={updatingRole} className="btn btn-primary">
                {updatingRole ? 'Updating...' : 'Confirm Role Switch'}
              </button>
            </>
          }
        >
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Assign a new role to <strong>{userForRoleChange?.name}</strong> ({userForRoleChange?.email}).
              This will update their access permissions immediately.
            </p>

            <div className="form-group">
              <label className="form-label">Select New Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="form-select"
              >
                <option value="student">Student (Browse, Enroll, Submit, Quizzes)</option>
                <option value="teacher">Teacher / Instructor (Author Courses, Grade, Quizzes)</option>
                <option value="admin">Administrator (Full System Control)</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete User Modal */}
      {userToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setUserToDelete(null)}
          title="Confirm User Deletion"
          footer={
            <>
              <button onClick={() => setUserToDelete(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleDeleteUser} disabled={deleting} className="btn btn-danger">
                {deleting ? 'Deleting...' : 'Delete User'}
              </button>
            </>
          }
        >
          <p style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete user <strong>"{userToDelete.name}"</strong> ({userToDelete.email})?
            This operation cannot be reversed.
          </p>
        </Modal>
      )}
    </div>
  );
};

export default ManageUsers;
