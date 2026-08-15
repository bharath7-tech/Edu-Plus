import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import DashboardHeader from '../components/DashboardHeader';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { User, Mail, Phone, Lock, Save, Shield, KeyRound } from 'lucide-react';

const Profile = () => {
  const { user, updateUserData } = useAuth();

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    profileImage: user?.profileImage || ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    setAlert(null);
    try {
      const res = await authService.updateProfile(profileData);
      if (res.data?.success) {
        updateUserData(res.data.data);
        setAlert({ type: 'success', message: 'Profile details updated successfully!' });
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update profile.'
      });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (passwordData.newPassword.length < 6) {
      setAlert({ type: 'error', message: 'New password must be at least 6 characters long.' });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setAlert({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setLoadingPassword(true);
    try {
      const res = await authService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      if (res.data?.success) {
        setAlert({ type: 'success', message: 'Password changed successfully!' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to change password. Verify your current password.'
      });
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <div style={{ flex: 1, backgroundColor: 'var(--bg-main)', minHeight: '100vh' }}>
      <DashboardHeader
        title="Account Profile & Settings"
        subtitle="Manage your personal details, contact information, and security preferences."
      />

      <div className="dashboard-content" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
          {/* Profile Details Form */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={20} color="var(--primary)" /> Personal Information
              </h3>
            </div>

            <form onSubmit={handleProfileUpdate}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
                <img
                  src={profileData.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                  alt={profileData.name}
                  style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <label className="form-label">Avatar Image URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={profileData.profileImage}
                    onChange={(e) => setProfileData({ ...profileData, profileImage: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address (Read-only)</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  className="form-control"
                  disabled
                  style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  placeholder="+1 (555) 000-0000"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Bio / Academic Interests</label>
                <textarea
                  rows="3"
                  placeholder="Tell us about yourself or your teaching background..."
                  value={profileData.bio}
                  onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                  className="form-control"
                />
              </div>

              <button
                type="submit"
                disabled={loadingProfile}
                className="btn btn-primary"
                style={{ width: '100%', display: 'flex', gap: '0.5rem' }}
              >
                <Save size={18} /> {loadingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <KeyRound size={20} color="var(--primary)" /> Change Password
              </h3>
            </div>

            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Re-type new password"
                  value={passwordData.confirmNewPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })}
                  className="form-control"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loadingPassword}
                className="btn btn-secondary"
                style={{ width: '100%', display: 'flex', gap: '0.5rem' }}
              >
                <Lock size={18} /> {loadingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>

            <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                <Shield size={16} color="var(--success)" /> Role-Based Access Level
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Your current authenticated role is: <strong>{user?.role?.toUpperCase()}</strong>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
