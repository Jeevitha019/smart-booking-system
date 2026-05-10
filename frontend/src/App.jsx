import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ExpertList from './pages/ExpertList';
import ExpertDetail from './pages/ExpertDetail';
import MyBookings from './pages/MyBookings';

function App() {
  return (
    <Router>
      <div className="app-container">
        <header className="header">
          <Link to="/" className="logo">ExpertBook</Link>
          <nav className="nav-links">
            <Link to="/" className="nav-link">Find Experts</Link>
            <Link to="/my-bookings" className="nav-link">My Bookings</Link>
          </nav>
        </header>

        <main className="animate-fade-in">
          <Routes>
            <Route path="/" element={<ExpertList />} />
            <Route path="/experts/:id" element={<ExpertDetail />} />
            <Route path="/my-bookings" element={<MyBookings />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
