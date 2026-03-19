import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NewEntry from './pages/NewEntry';
import './index.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new-entry" element={<NewEntry />} />
          <Route path="/edit-entry/:id" element={<NewEntry />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
