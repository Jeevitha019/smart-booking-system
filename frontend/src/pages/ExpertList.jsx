import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getExperts } from '../services/api';

const ExpertList = () => {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchExperts = async () => {
    setLoading(true);
    try {
      const res = await getExperts({ search, category, page, limit: 6 });
      setExperts(res.data.experts);
      setTotalPages(res.data.totalPages);
      setError(null);
    } catch (err) {
      setError('Failed to fetch experts. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperts();
    // eslint-disable-next-line
  }, [search, category, page]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1); // Reset page on filter change
  };

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <input 
          type="text" 
          placeholder="Search experts by name..." 
          className="form-input"
          value={search}
          onChange={handleSearchChange}
        />
        <select className="form-select" value={category} onChange={handleCategoryChange}>
          <option value="">All Categories</option>
          <option value="Health">Health</option>
          <option value="Technology">Technology</option>
          <option value="Finance">Finance</option>
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading experts...</div>
      ) : error ? (
        <div style={{ color: 'red', textAlign: 'center', padding: '3rem' }}>{error}</div>
      ) : experts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>No experts found matching your criteria.</div>
      ) : (
        <>
          <div className="grid-3">
            {experts.map(expert => (
              <div key={expert._id} className="card">
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{expert.name}</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  {expert.category} &bull; {expert.experience} yrs exp
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '600' }}>⭐ {expert.rating}</span>
                  <Link to={`/experts/${expert._id}`} className="btn btn-primary">Book Session</Link>
                </div>
              </div>
            ))}
          </div>
          
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
              <button 
                className="btn btn-primary" 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </button>
              <span style={{ padding: '0.75rem' }}>Page {page} of {totalPages}</span>
              <button 
                className="btn btn-primary" 
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExpertList;
