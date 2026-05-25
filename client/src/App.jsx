import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home'; 
import Submitagenda from './pages/Submitagenda/Submitagenda';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/submit-agenda" element={<Submitagenda />} />
      </Routes>
      
      <Footer />
    </div>
  );
}

export default App;
