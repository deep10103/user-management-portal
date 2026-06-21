import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineLockClosed, HiOutlinePencil, HiOutlineCheckCircle, HiOutlineCloudUpload } from 'react-icons/hi';
import api from '../api/axios';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_SIZE = 5 * 1024 * 1024;

export default function Profile() {
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [file, setFile] = useState(null);

  const [editForm, setEditForm] = useState({
    fullName: '', dateOfBirth: '', email: '', mobileNumber: '', address: ''
  });
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/profile');
      setProfile(data);
      setEditForm({
        fullName: data.fullName || '',
        dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : '',
        email: data.email || '',
        mobileNumber: data.mobileNumber || '',
        address: data.address || ''
      });
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleFileSelect = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      toast.error('Invalid file type. Only JPG, PNG, and PDF allowed.');
      return;
    }
    if (selected.size > MAX_SIZE) {
      toast.error('File size exceeds 5 MB limit.');
      return;
    }
    setFile(selected);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      return toast.error('Please enter a valid email address');
    }
    
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(editForm).forEach(([key, val]) => formData.append(key, val));
      if (file) formData.append('file', file);

      const { data } = await api.put('/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Profile updated!');
      setProfile(data.user);
      setEditing(false);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    setChangingPw(true);
    try {
      const { data } = await api.put('/profile/change-password', {
        oldPassword: pwForm.oldPassword,
        newPassword: pwForm.newPassword
      });
      toast.success(data.message);
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return 'Not set';
    return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return <div className="page-loader"><div className="spinner" /></div>;
  }

  return (
    <>
      <div className="page-header">
        <h1>Profile</h1>
        <p>View and manage your account information</p>
      </div>

      {/* Profile Info / Edit Form */}
      <div className="card">
        <div className="card-title" style={{ justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <HiOutlineUser /> Profile Information
          </span>
          {!editing && (
            <button className="btn btn-secondary" onClick={() => setEditing(true)} id="edit-profile-btn"
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
              <HiOutlinePencil /> Edit
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleEditSubmit} id="edit-profile-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="edit-fullName">Full Name</label>
                <input id="edit-fullName" className="form-input" type="text" name="fullName"
                  value={editForm.fullName} onChange={handleEditChange} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-dob">Date of Birth</label>
                <input id="edit-dob" className="form-input" type="date" name="dateOfBirth"
                  value={editForm.dateOfBirth} onChange={handleEditChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="edit-email">Email</label>
                <input id="edit-email" className="form-input" type="email" name="email"
                  value={editForm.email} onChange={handleEditChange} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-mobile">Mobile Number</label>
                <input id="edit-mobile" className="form-input" type="tel" name="mobileNumber"
                  value={editForm.mobileNumber} onChange={handleEditChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-address">Address</label>
              <textarea id="edit-address" className="form-input" name="address"
                value={editForm.address} onChange={handleEditChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Upload Document</label>
              <div className={`file-upload-zone ${file ? 'has-file' : ''}`}
                onClick={() => fileRef.current?.click()}>
                {file ? (
                  <div className="file-name"><HiOutlineCheckCircle /> {file.name}</div>
                ) : (
                  <>
                    <div className="file-upload-icon"><HiOutlineCloudUpload /></div>
                    <div className="file-upload-text">Click to upload</div>
                    <div className="file-upload-hint">JPG, PNG or PDF — Max 5 MB</div>
                  </>
                )}
                <input type="file" ref={fileRef} onChange={handleFileSelect}
                  accept=".jpg,.jpeg,.png,.pdf" style={{ display: 'none' }} />
              </div>
            </div>

            <div className="btn-group">
              <button type="submit" className="btn btn-primary" disabled={saving} id="save-edit-btn">
                {saving ? <span className="spinner" /> : 'Save Changes'}
              </button>
              <button type="button" className="btn btn-secondary"
                onClick={() => { setEditing(false); setFile(null); }} id="cancel-edit-btn">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-grid">
            <div className="profile-field">
              <div className="profile-field-label">Username</div>
              <div className="profile-field-value">{profile?.username || '—'}</div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Full Name</div>
              <div className="profile-field-value">{profile?.fullName || 'Not set'}</div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Date of Birth</div>
              <div className="profile-field-value">{formatDate(profile?.dateOfBirth)}</div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Email</div>
              <div className="profile-field-value">{profile?.email || 'Not set'}</div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Mobile Number</div>
              <div className="profile-field-value">{profile?.mobileNumber || 'Not set'}</div>
            </div>
            <div className="profile-field">
              <div className="profile-field-label">Address</div>
              <div className="profile-field-value">{profile?.address || 'Not set'}</div>
            </div>
            {profile?.uploadedFile?.originalName && (
              <div className="profile-field">
                <div className="profile-field-label">Uploaded File</div>
                <div className="profile-field-value">{profile.uploadedFile.originalName}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Change Password */}
      <div className="card">
        <div className="card-title">
          <HiOutlineLockClosed /> Change Password
        </div>
        <form onSubmit={handlePasswordChange} id="change-password-form">
          <div className="form-group">
            <label className="form-label" htmlFor="pw-old">Current Password</label>
            <input id="pw-old" className="form-input" type="password" placeholder="Enter current password"
              value={pwForm.oldPassword} onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pw-new">New Password</label>
              <input id="pw-new" className="form-input" type="password" placeholder="Min 6 characters"
                value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pw-confirm">Confirm New Password</label>
              <input id="pw-confirm" className="form-input" type="password" placeholder="Re-enter new password"
                value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={changingPw} id="change-pw-btn">
            {changingPw ? <span className="spinner" /> : 'Update Password'}
          </button>
        </form>
      </div>
    </>
  );
}
