import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { NavigationProvider } from './context/NavigationContext';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import AdminPage from './pages/AdminPage';
import PageTransition from './components/common/PageTransition';

export default function App() {
  return (
    <NavigationProvider>
      <Router>
        <PageTransition>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/building/:buildingCode" element={<MapPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </PageTransition>
      </Router>
    </NavigationProvider>
  );
}
