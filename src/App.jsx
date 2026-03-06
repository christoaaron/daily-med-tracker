import { useState, useEffect } from 'react';
import './App.css';

const SVGIcons = {
  Plus: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Check: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  ),
  Pill: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"></path>
      <line x1="8.5" y1="8.5" x2="15.5" y2="15.5"></line>
    </svg>
  ),
  Clock: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  ),
  X: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  Trash: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  ),
  Sun: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"></circle>
      <line x1="12" y1="1" x2="12" y2="3"></line>
      <line x1="12" y1="21" x2="12" y2="23"></line>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
      <line x1="1" y1="12" x2="3" y2="12"></line>
      <line x1="21" y1="12" x2="23" y2="12"></line>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
    </svg>
  ),
  Sunset: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v2"></path>
      <path d="m4.93 10.93 1.41 1.41"></path>
      <path d="M2 18h20"></path>
      <path d="M20 14h2"></path>
      <path d="m19.07 10.93-1.41 1.41"></path>
      <path d="M22 22H2"></path>
      <path d="m8 6h8"></path>
      <path d="M16 18a4 4 0 0 0-8 0"></path>
    </svg>
  ),
  Moon: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
  )
};

const TIME_WINDOWS = [
  { id: 'morning', label: 'Morning', icon: <SVGIcons.Sun /> },
  { id: 'evening', label: 'Evening', icon: <SVGIcons.Sunset /> },
  { id: 'night', label: 'Night', icon: <SVGIcons.Moon /> }
];

// Helper to get current YYYY-MM-DD in GMT+7 (Asia/Jakarta)
const getGMT7DateString = () => {
  return new Intl.DateTimeFormat('en-CA', { 
    timeZone: 'Asia/Jakarta', 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  }).format(new Date()); 
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('medTracker_auth') === 'true';
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState(false);

  const [meds, setMeds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMed, setNewMed] = useState({ name: '', dosage: '', timeWindow: 'morning' });

  // Fetch meds from Postgres database on mount
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchMeds = async () => {
      try {
        const res = await fetch('/api/meds');
        if (res.ok) {
          const data = await res.json();
          setMeds(data);
        }
      } catch (error) {
        console.error('Failed to fetch meds:', error);
      }
    };
    
    fetchMeds();
  }, []);

  // Compute stats
  const totalMeds = meds.length;
  const takenMeds = meds.filter(m => m.status === 'taken').length;
  const pendingMeds = meds.filter(m => m.status === 'pending').length;
  
  const handleAddMed = async (e) => {
    e.preventDefault();
    if (!newMed.name) return;
    
    try {
      const res = await fetch('/api/meds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newMed.name,
          dosage: newMed.dosage || 'N/A',
          timeWindow: newMed.timeWindow,
          status: 'pending'
        })
      });
      
      if (res.ok) {
        const addedMed = await res.json();
        setMeds([...meds, addedMed]);
      }
    } catch (error) {
      console.error('Failed to add med:', error);
    }
    
    setIsModalOpen(false);
    setNewMed({ name: '', dosage: '', timeWindow: 'morning' });
  };

  const toggleStatus = async (id, newStatus) => {
    // Optimistic update
    setMeds(meds.map(med => med.id === id ? { ...med, status: newStatus } : med));
    
    try {
      await fetch('/api/meds', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const deleteMed = async (id) => {
    // Optimistic update
    setMeds(meds.filter(med => med.id !== id));
    
    try {
      await fetch(`/api/meds?id=${id}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Failed to delete med:', error);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const APP_PASSWORD = import.meta.env.VITE_APP_PASSWORD || 'password123';
    
    if (loginPassword === APP_PASSWORD) {
      setIsAuthenticated(true);
      localStorage.setItem('medTracker_auth', 'true');
      setLoginError(false);
      setLoginPassword('');
    } else {
      setLoginError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('medTracker_auth');
  };

  if (!isAuthenticated) {
    return (
      <>
        <div className="bg-shape bg-shape-1"></div>
        <div className="bg-shape bg-shape-2"></div>
        <div className="modal-overlay animate-fade-in" style={{ background: 'transparent' }}>
          <div className="modal glass-panel">
            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <span className="brand" style={{ justifyContent: 'center' }}>
                <SVGIcons.Pill />
                <span>Med<span className="brand-accent">Tracker</span></span>
              </span>
            </h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Enter Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  value={loginPassword} 
                  onChange={e => setLoginPassword(e.target.value)} 
                  placeholder="Password"
                  required
                  autoFocus
                />
                {loginError && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginTop: '0.5rem' }}>Incorrect password</p>}
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.8rem' }}>
                Unlock Dashboard
              </button>
            </form>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="bg-shape bg-shape-1"></div>
      <div className="bg-shape bg-shape-2"></div>
      
      <div className="app-container animate-fade-in">
        <header>
          <h1 className="brand">
            <SVGIcons.Pill />
            <span>Med<span className="brand-accent">Tracker</span></span>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="date-display">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.4rem', borderRadius: '50%' }} title="Lock App">
              <SVGIcons.X />
            </button>
          </div>
        </header>

        <section className="dashboard-stats">
          <div className="stat-card glass-panel">
            <div className="stat-number">{totalMeds}</div>
            <div className="stat-label">Total Meds</div>
          </div>
          <div className="stat-card glass-panel" style={{ borderBottom: '4px solid var(--success)'}}>
            <div className="stat-number">{takenMeds}</div>
            <div className="stat-label">Taken</div>
          </div>
          <div className="stat-card glass-panel" style={{ borderBottom: '4px solid var(--warning)'}}>
            <div className="stat-number">{pendingMeds}</div>
            <div className="stat-label">Pending</div>
          </div>
        </section>

        {TIME_WINDOWS.map(window => {
          const windowMeds = meds.filter(m => m.timeWindow === window.id);
          
          if (windowMeds.length === 0) return null;

          return (
            <section key={window.id} className="time-window-section">
              <h2 className="section-header time-window-header">
                {window.icon} {window.label}
              </h2>
              <div className="med-grid">
                {windowMeds.map(med => (
                  <div key={med.id} className={`med-card glass-panel ${med.status === 'taken' ? 'taken' : ''} ${med.status === 'missed' ? 'missed' : ''}`}>
                    <div className="med-header">
                      <div>
                        <div className="med-title">{med.name}</div>
                        <div className="med-dosage">{med.dosage}</div>
                      </div>
                      <div className={`badge badge-${med.status}`}>
                        {med.status}
                      </div>
                    </div>
                    
                    <div className="med-time">
                      <SVGIcons.Clock /> {window.label}
                    </div>
                    
                    <div className="med-actions">
                      {med.status !== 'taken' && (
                        <button className="btn btn-success" onClick={() => toggleStatus(med.id, 'taken')} title="Mark as taken">
                          <SVGIcons.Check /> Taken
                        </button>
                      )}
                      {med.status === 'taken' && (
                        <button className="btn btn-secondary" onClick={() => toggleStatus(med.id, 'pending')} title="Undo">
                          <SVGIcons.X /> Undo
                        </button>
                      )}
                      <button className="btn btn-danger" onClick={() => deleteMed(med.id)} title="Delete">
                        <SVGIcons.Trash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {meds.length === 0 && (
          <section className="time-window-section">
            <div className="glass-panel empty-state">
              <p>No medications scheduled for today. Add one below!</p>
            </div>
          </section>
        )}
      </div>

      <button className="btn btn-primary fab" onClick={() => setIsModalOpen(true)} aria-label="Add Medication">
        <SVGIcons.Plus />
      </button>

      {isModalOpen && (
        <div className="modal-overlay animate-fade-in" onClick={(e) => { if(e.target === e.currentTarget) setIsModalOpen(false) }}>
          <div className="modal glass-panel">
            <h2>Add Medication</h2>
            <form onSubmit={handleAddMed}>
              <div className="form-group">
                <label>Medication Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newMed.name} 
                  onChange={e => setNewMed({...newMed, name: e.target.value})} 
                  placeholder="e.g. Vitamin D"
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Dosage</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newMed.dosage} 
                  onChange={e => setNewMed({...newMed, dosage: e.target.value})} 
                  placeholder="e.g. 500mg (optional)"
                />
              </div>
              <div className="form-group">
                <label>Time Window</label>
                <select 
                  className="form-control"
                  value={newMed.timeWindow}
                  onChange={e => setNewMed({...newMed, timeWindow: e.target.value})}
                  required
                >
                  {TIME_WINDOWS.map(window => (
                    <option key={window.id} value={window.id}>
                      {window.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Med</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
