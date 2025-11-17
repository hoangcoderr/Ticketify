import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Subnavbar from './components/Subnavbar';
import Home from './page/home';
import Search from './page/Search';
import EventDetail from './pages/EventDetail/EventDetail';
import MyTickets from './pages/MyTickets/MyTickets';
import MyEvents from './pages/MyEvents/MyEvents';
import Profile from './pages/Profile/Profile';
import CreateEvent from './pages/CreateEvent/CreateEvent';
import ReportsManagement from './pages/ReportsManagement/ReportsManagement';
import './App.css';

function App() {
  return (
    <div className="App">
      <Router>
        <Navbar />
        <Subnavbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/event/:id" element={<EventDetail />} />
          <Route path="/my-tickets" element={<MyTickets />} />
          <Route path="/my-events" element={<MyEvents />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/create-event" element={<CreateEvent />} />
          <Route path="/reports" element={<ReportsManagement />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
