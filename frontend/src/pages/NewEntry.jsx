import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, AlertCircle, Send } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const NewEntry = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    customerName: '',
    guardianName: '',
    contactDetails: '',
    articleName: '',
    jewelryWeight: '',
    metalType: 'gold',
    metalPercentage: '',
    amountNeeded: '',
    interestRate: 3
  });

  useEffect(() => {
    if (isEditMode) {
      const fetchEntry = async () => {
        try {
          const res = await axios.get(`${API_URL}/entries/${id}`);
          const data = res.data;
          setFormData({
            customerName: data.customerName || '',
            guardianName: data.guardianName || '',
            contactDetails: data.contactDetails || '',
            articleName: data.articleName || '',
            jewelryWeight: data.jewelryWeight || '',
            metalType: data.metalType || 'gold',
            metalPercentage: data.metalPercentage || '',
            amountNeeded: data.amountNeeded || '',
            interestRate: data.interestRate || 3
          });
          setFetching(false);
        } catch (err) {
          setError(err.response?.data?.error || err.message);
          setFetching(false);
        }
      };
      fetchEntry();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e, status) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        jewelryWeight: Number(formData.jewelryWeight),
        metalPercentage: Number(formData.metalPercentage),
        amountNeeded: Number(formData.amountNeeded),
        interestRate: Number(formData.interestRate),
        status
      };

      if (isEditMode) {
        await axios.put(`${API_URL}/entries/${id}`, payload);
      } else {
        await axios.post(`${API_URL}/entries`, payload);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--primary-color)', borderTopColor: 'transparent', borderRadius: '50%' }} />
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem', fontSize: '1.75rem', fontWeight: 600 }}>
        {isEditMode ? 'Edit Vault Entry' : 'Create Vault Entry'}
      </h2>
      
      {error && (
        <div style={{ background: 'rgba(248, 81, 73, 0.1)', border: '1px solid var(--danger-color)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger-color)' }}>
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <form>
        <div className="input-row">
          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input type="text" name="customerName" className="form-input" placeholder="e.g. John Doe" value={formData.customerName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Father/Husband Name</label>
            <input type="text" name="guardianName" className="form-input" placeholder="e.g. Richard Doe" value={formData.guardianName} onChange={handleChange} required />
          </div>
        </div>

        <div className="input-row">
          <div className="form-group">
            <label className="form-label">Article Name</label>
            <input type="text" name="articleName" className="form-input" placeholder="e.g. Gold Ring" value={formData.articleName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Contact Details</label>
            <input type="text" name="contactDetails" className="form-input" placeholder="+91 99999 99999" value={formData.contactDetails} onChange={handleChange} required />
          </div>
        </div>

        <div className="input-row">
          <div className="form-group">
            <label className="form-label">Metal Type</label>
            <select name="metalType" className="form-select" value={formData.metalType} onChange={handleChange}>
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Jewelry Weight (g)</label>
            <input type="number" name="jewelryWeight" className="form-input" placeholder="e.g. 15.5" step="0.01" value={formData.jewelryWeight} onChange={handleChange} required />
          </div>
        </div>

        <div className="input-row">
          <div className="form-group">
            <label className="form-label">Metal Purity (%)</label>
            <input type="number" name="metalPercentage" className="form-input" placeholder="e.g. 91.6 (22K)" step="0.1" value={formData.metalPercentage} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Amount Needed (₹)</label>
            <input type="number" name="amountNeeded" className="form-input" placeholder="e.g. 50000" value={formData.amountNeeded} onChange={handleChange} required />
          </div>
        </div>

        <div className="form-group" style={{ maxWidth: '50%' }}>
          <label className="form-label">Interest Rate (%)</label>
          <input type="number" name="interestRate" className="form-input" placeholder="Default 3%" step="0.1" value={formData.interestRate} onChange={handleChange} required />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', gap: '1rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
            Cancel
          </button>
          <button type="button" className="btn btn-secondary" disabled={loading} onClick={(e) => handleSave(e, 'draft')}>
            {loading ? <div className="loader" style={{ width: '20px', height: '20px', border: '2px solid var(--text-primary)', borderTopColor: 'transparent', borderRadius: '50%' }} /> : <><Save size={20} /> Save as Draft</>}
          </button>
          <button type="button" className="btn" disabled={loading} onClick={(e) => handleSave(e, 'published')}>
            {loading ? <div className="loader" style={{ width: '20px', height: '20px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%' }} /> : <><Send size={20} /> Publish</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewEntry;
