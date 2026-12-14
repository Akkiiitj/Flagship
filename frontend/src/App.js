import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Pages
import Dashboard from './pages/Dashboard';
import PatientRegistration from './pages/PatientRegistration';
import AppointmentScheduling from './pages/AppointmentScheduling';
import DoctorManagement from './pages/DoctorManagement';
import MedicalRecords from './pages/MedicalRecords';
import AppointmentManagement from './pages/AppointmentManagement';
import LogManagement from './pages/LogManagement';
import LoginPage from './pages/LoginPage';
import DoctorDashboard from './pages/DoctorDashboard';
import FrontDeskDashboard from './pages/FrontDeskDashboard';
import PrescriptionDashboard from './pages/PrescriptionDashboard';
import AppointmentView from './pages/AppointmentView';
import PatientPrescription from './pages/PatientPrescriptionDashboard';
import MayaPage from './pages/MayaPage';
import PrescriptionManagement from './pages/PrescriptionManagement';
import PrescriptionView from './pages/PrescriptionView';
import PatientManagement from './pages/PatientManagement';
// Components
import Layout from './components/Layout';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
  },
});

// Helper component to wrap Layout only for protected routes
function AppRoutes() {
  return (
    <Routes>
      {/* Login route - no layout */}
      <Route path="/" element={<LoginPage />} />


      {/* All other routes under layout */}
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/doctordashboard" element={<DoctorDashboard />} />
        <Route path="/patient-registration" element={<PatientRegistration />} />
        <Route path="/appointments" element={<AppointmentScheduling />} />
        <Route path="/doctors" element={<DoctorManagement />} />
        <Route path="/medical-records" element={<MedicalRecords />} />
        <Route path="/appointmentmanagement" element={<AppointmentManagement />} />
        <Route path="/logmanagement" element={<LogManagement />} />
        <Route path="/frontdeskdashboard" element={<FrontDeskDashboard />} />
        <Route path="/prescriptiondashboard" element={<PrescriptionDashboard />} />
        <Route path="/appointmentview" element={<AppointmentView />} />
        <Route path="/patientprescription" element={<PatientPrescription />} />
        <Route path="/voice" element={<MayaPage />} />
        <Route path="/prescriptionmanagement" element={<PrescriptionManagement />} />
        <Route path="/prescription/translate" element={<PrescriptionView />} />
        <Route path="/patientmanagement" element={<PatientManagement />} />
      </Route>
    </Routes>
  );
}


function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppRoutes />
      </Router>
    </ThemeProvider>
  );
}


export default App;
