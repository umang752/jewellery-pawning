import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { IndianRupee, Weight, ArrowUpRight, Clock, Edit, Search, ChevronLeft, ChevronRight, FileText, CheckCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    recentEntries: [],
    stats: {
      totalEntries: 0,
      totalLoaned: 0,
      totalGoldWeight: 0,
      totalSilverWeight: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('published');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchDashboard();
  }, [activeTab, currentPage]);

  useEffect(() => {
    const isDateActive = dateFilter !== 'all';
    
    if (!searchTerm.trim() && !isDateActive) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }

    let startDateParam = '';
    let endDateParam = '';

    if (isDateActive) {
      const now = new Date();
      let start = null;
      let end = null;
      
      switch(dateFilter) {
        case '1week':
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
          break;
        case '30days':
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
          break;
        case 'lastMonth':
          start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
          break;
        case 'thisYear':
          start = new Date(now.getFullYear(), 0, 1);
          break;
        case 'custom':
          if (customStart && customStart.length === 10) {
            const [d, m, y] = customStart.split('/');
            start = new Date(`${y}-${m}-${d}T00:00:00`);
          }
          if (customEnd && customEnd.length === 10) {
            const [d, m, y] = customEnd.split('/');
            end = new Date(`${y}-${m}-${d}T23:59:59.999`);
          }
          break;
        default:
          break;
      }
      if (start) startDateParam = `&startDate=${start.toISOString()}`;
      if (end) endDateParam = `&endDate=${end.toISOString()}`;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await axios.get(`${API_URL}/entries/search?q=${searchTerm}${startDateParam}${endDateParam}`);
        setSearchResults(response.data);
      } catch (error) {
        console.error("Error searching:", error);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, dateFilter, customStart, customEnd]);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API_URL}/dashboard?page=${currentPage}&status=${activeTab}`);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div className="loader"><ArrowUpRight size={40} color="var(--primary-color)" /></div>
      </div>
    );
  }

  const renderEntryList = (entriesToRender) => {
    if (entriesToRender.length === 0) {
      return <p style={{ color: 'var(--text-secondary)' }}>No entries found.</p>;
    }
    return (
      <div className="entries-list">
        {entriesToRender.map(entry => (
          <div key={entry._id} className="entry-item">
            <div className="entry-info">
              <span className="entry-name" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {entry.customerName} 
                <span style={{fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 'normal'}}>
                  (Relative: {entry.guardianName})
                </span>
                {entry.status === 'draft' && (
                  <span style={{ fontSize: '0.7rem', background: 'rgba(245, 158, 11, 0.2)', color: 'var(--primary-color)', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Draft</span>
                )}
              </span>
              <span className="entry-details">
                {entry.articleName} • {entry.metalType.toUpperCase()} • {entry.jewelryWeight}g • {entry.metalPercentage}% Purity
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', textAlign: 'right' }}>
              <div>
                <div className="entry-amount">+₹{entry.amountNeeded.toLocaleString()}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  @ {entry.interestRate}% int.
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {new Date(entry.createdAt).toLocaleDateString('en-GB')}
                </div>
              </div>
              <button onClick={() => navigate(`/edit-entry/${entry._id}`)} className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '8px' }}>
                <Edit size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const { stats, recentEntries } = data;
  const isFiltering = searchTerm.trim().length > 0 || dateFilter !== 'all';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 600 }}>Overview</h1>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', width: '100%', maxWidth: '600px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Search name, relative, or article..." 
              className="form-input" 
              style={{ width: '100%', paddingLeft: '2.5rem' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="form-select" 
            style={{ minWidth: '150px' }}
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="1week">1 Week</option>
            <option value="lastMonth">Last Month</option>
            <option value="30days">30 Days</option>
            <option value="thisYear">This Year</option>
            <option value="custom">Date Between</option>
          </select>
        </div>
      </div>

      {dateFilter === 'custom' && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center', justifyContent: 'flex-end' }}>
          <span style={{ color: 'var(--text-secondary)' }}>From:</span>
          <input 
            type="text" 
            className="form-input" 
            placeholder="DD/MM/YYYY" 
            value={customStart} 
            onChange={(e) => {
              let val = e.target.value.replace(/\D/g, '');
              if (val.length >= 2 && val.length < 4) val = val.slice(0, 2) + '/' + val.slice(2);
              else if (val.length >= 4) val = val.slice(0, 2) + '/' + val.slice(2, 4) + '/' + val.slice(4, 8);
              setCustomStart(val);
            }} 
            style={{ padding: '0.4rem 0.8rem', width: '130px', textAlign: 'center' }} 
            maxLength={10} 
          />
          <span style={{ color: 'var(--text-secondary)' }}>To:</span>
          <input 
            type="text" 
            className="form-input" 
            placeholder="DD/MM/YYYY" 
            value={customEnd} 
            onChange={(e) => {
              let val = e.target.value.replace(/\D/g, '');
              if (val.length >= 2 && val.length < 4) val = val.slice(0, 2) + '/' + val.slice(2);
              else if (val.length >= 4) val = val.slice(0, 2) + '/' + val.slice(2, 4) + '/' + val.slice(4, 8);
              setCustomEnd(val);
            }} 
            style={{ padding: '0.4rem 0.8rem', width: '130px', textAlign: 'center' }} 
            maxLength={10} 
          />
        </div>
      )}
      
      {!isFiltering && (
        <div className="stats-grid">
        <div className="glass-panel stat-card">
          <div className="stat-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IndianRupee size={16} /> Total Vault Value
          </div>
          <div className="stat-value">₹{stats.totalLoaned.toLocaleString()}</div>
        </div>
        
        <div className="glass-panel stat-card">
          <div className="stat-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Weight size={16} /> Total Gold
          </div>
          <div className="stat-value gold">{stats.totalGoldWeight.toFixed(2)} g</div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Weight size={16} /> Total Silver
          </div>
          <div className="stat-value silver">{stats.totalSilverWeight.toFixed(2)} g</div>
        </div>
        </div>
      )}

      {!isFiltering && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--surface-border)', paddingBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                onClick={() => { setActiveTab('published'); setCurrentPage(1); }}
                style={{ background: 'transparent', border: 'none', color: activeTab === 'published' ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: activeTab === 'published' ? 600 : 400, fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <CheckCircle size={18} /> Published
              </button>
              <button 
                onClick={() => { setActiveTab('draft'); setCurrentPage(1); }}
                style={{ background: 'transparent', border: 'none', color: activeTab === 'draft' ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: activeTab === 'draft' ? 600 : 400, fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <FileText size={18} /> Drafts
              </button>
            </div>
          </div>
          {renderEntryList(recentEntries)}
          
          {data.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--surface-border)' }}>
              <button 
                className="btn btn-secondary" 
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                style={{ padding: '0.4rem 1rem', borderRadius: '8px', opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <ChevronLeft size={18} /> Previous
              </button>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Page {currentPage} of {data.totalPages}
              </span>
              <button 
                className="btn btn-secondary" 
                disabled={currentPage === data.totalPages} 
                onClick={() => setCurrentPage(p => Math.min(data.totalPages, p + 1))}
                style={{ padding: '0.4rem 1rem', borderRadius: '8px', opacity: currentPage === data.totalPages ? 0.5 : 1, cursor: currentPage === data.totalPages ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                Next <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      )}

      {isFiltering && (
        <div className="glass-panel" style={{ marginTop: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search size={20} /> {isSearching ? 'Searching...' : `Search Results (${searchResults?.length || 0})`}
          </h2>
          {!isSearching && searchResults && renderEntryList(searchResults)}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
