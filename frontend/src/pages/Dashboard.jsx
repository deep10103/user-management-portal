import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineCloudUpload, HiOutlineDocumentText, HiOutlineDocument, HiOutlineCheckCircle } from 'react-icons/hi';
import api from '../api/axios';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export default function Dashboard() {
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState({ pdf: false, docx: false });
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    dateOfBirth: '',
    email: '',
    mobileNumber: '',
    address: ''
  });
  const [existingFile, setExistingFile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/profile');
      setForm({
        fullName: data.fullName || '',
        dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : '',
        email: data.email || '',
        mobileNumber: data.mobileNumber || '',
        address: data.address || ''
      });
      if (data.uploadedFile?.originalName) {
        setExistingFile(data.uploadedFile);
      }
    } catch (err) {
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return toast.error('Please enter a valid email address');
    }

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append('fullName', form.fullName);
      formData.append('dateOfBirth', form.dateOfBirth);
      formData.append('email', form.email);
      formData.append('mobileNumber', form.mobileNumber);
      formData.append('address', form.address);
      if (file) formData.append('file', file);

      const { data } = await api.put('/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success(data.message || 'Profile saved!');
      if (data.user?.uploadedFile?.originalName) {
        setExistingFile(data.user.uploadedFile);
      }
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (type) => {
    setDownloading((prev) => ({ ...prev, [type]: true }));
    try {
      const { data } = await api.get(`/documents/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `profile.${type === 'pdf' ? 'pdf' : 'docx'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`${type.toUpperCase()} downloaded!`);
    } catch (err) {
      toast.error(`Failed to download ${type.toUpperCase()}`);
    } finally {
      setDownloading((prev) => ({ ...prev, [type]: false }));
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Manage your personal details and generate documents</p>
      </div>

      {/* Personal Details Form */}
      <div className="card">
        <div className="card-title">
          <HiOutlineDocumentText /> Personal Details
        </div>

        <form onSubmit={handleSubmit} id="profile-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="dash-fullName">Full Name</label>
              <input
                id="dash-fullName"
                className="form-input"
                type="text"
                name="fullName"
                placeholder="John Doe"
                value={form.fullName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="dash-dob">Date of Birth</label>
              <input
                id="dash-dob"
                className="form-input"
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="dash-email">Email</label>
              <input
                id="dash-email"
                className="form-input"
                type="email"
                name="email"
                placeholder="john@example.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="dash-mobile">Mobile Number</label>
              <input
                id="dash-mobile"
                className="form-input"
                type="tel"
                name="mobileNumber"
                placeholder="+91 98765 43210"
                value={form.mobileNumber}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="dash-address">Address</label>
            <textarea
              id="dash-address"
              className="form-input"
              name="address"
              placeholder="Enter your full address"
              value={form.address}
              onChange={handleChange}
            />
          </div>

          {/* File Upload */}
          <div className="form-group">
            <label className="form-label">Upload Document</label>
            <div
              className={`file-upload-zone ${file ? 'has-file' : ''}`}
              onClick={() => fileRef.current?.click()}
            >
              {file ? (
                <div className="file-name">
                  <HiOutlineCheckCircle /> {file.name}
                </div>
              ) : (
                <>
                  <div className="file-upload-icon"><HiOutlineCloudUpload /></div>
                  <div className="file-upload-text">
                    Click to upload or drag & drop
                  </div>
                  <div className="file-upload-hint">JPG, PNG or PDF — Max 5 MB</div>
                  {existingFile && (
                    <div className="file-upload-hint" style={{ marginTop: '0.5rem', color: 'var(--success)' }}>
                      Current file: {existingFile.originalName}
                    </div>
                  )}
                </>
              )}
              <input
                type="file"
                ref={fileRef}
                onChange={handleFileSelect}
                accept=".jpg,.jpeg,.png,.pdf"
                style={{ display: 'none' }}
                id="dash-file-upload"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={saving} id="save-profile-btn">
            {saving ? <span className="spinner" /> : 'Save Details'}
          </button>
        </form>
      </div>

      {/* Document Generation */}
      <div className="card">
        <div className="card-title">
          <HiOutlineDocument /> Generate Documents
        </div>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Download your profile data as a formatted document.
        </p>
        <div className="download-section">
          <button
            className="download-btn"
            onClick={() => handleDownload('pdf')}
            disabled={downloading.pdf}
            id="download-pdf-btn"
          >
            {downloading.pdf ? <span className="spinner" /> : <HiOutlineDocumentText />}
            Download PDF
          </button>
          <button
            className="download-btn"
            onClick={() => handleDownload('docx')}
            disabled={downloading.docx}
            id="download-docx-btn"
          >
            {downloading.docx ? <span className="spinner" /> : <HiOutlineDocument />}
            Download DOCX
          </button>
        </div>
      </div>
    </>
  );
}
