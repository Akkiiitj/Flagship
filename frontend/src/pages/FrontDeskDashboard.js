import React from 'react';
import { useState, useEffect } from 'react';
import { Box, Typography, Grid } from '@mui/material';
import SummaryCard from '../components/Common/SummaryCard';
import { ScheduleTable, DoctorCard } from '../components/FrontDeskComponents';
import { EventNote, CheckCircle, People, GroupAdd, ImageOutlined } from '@mui/icons-material';
import { appointmentService } from '../services/api/appointmentService';
import { doctorService } from '../services/api/doctorService';
import { patientService } from '../services/api/patientService';
import { APPOINTMENT_STATUS, DATE_FORMATS } from '../config/environment';
import { format } from 'date-fns';

const summaryData = [
    { label: "Today's Appointments", value: 1, icon: <EventNote />, color: '#00bcd4' },
    { label: 'Checked In', value: 1, icon: <CheckCircle />, color: '#009688' },
    { label: 'Total Doctors', value: 2, icon: <People />, color: '#2979ff' },
    { label: 'Total Patients', value: 2, icon: <GroupAdd />, color: '#673ab7' },
  ];
const scheduleData = [
    {
      time: '10:00 - 10:30',
      patient: 'Alex Morgan',
      doctor: 'Dr. Sarah Johnson',
      reason: 'Follow-up on hypertension',
      status: 'Scheduled',
      statusColor: 'info'
    }
  ];
  const doctorsData = [
    {
      name: 'Dr. Sarah Johnson',
      specialty: 'Cardiology',
      status: '2 slots available today',
      statusColor: 'success',
      img: ''
    },
    {
      name: 'Dr. Michael Chen',
      specialty: 'Neurology',
      status: 'Fully booked today',
      statusColor: 'error',
      img: ''
    }
  ];
  
const FrontDeskDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState('');
  const handleCardClick = (e) => {
    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.2)';
    setTimeout(() => {
      e.currentTarget.style.boxShadow = 'none';
    }, 200);
  };
  useEffect(() => {
    // fetchAppointments();
    fetchDoctors();
    fetchPatients();
}, []);

// const fetchAppointments = async () => {
//     try {
//         const data = await appointmentService.getAppointments();
//         setAppointments(data);
//     } catch (err) {
//         setError('Failed to fetch appointments');
//     }
// };

const fetchDoctors = async () => {
    try {
        const data = await doctorService.getDoctors();
        setDoctors(data);
    } catch (err) {
        setError('Failed to fetch doctors');
    }
};

const fetchPatients = async () => {
    try {
        const data = await patientService.getPatients();
        setPatients(data);
    } catch (err) {
        setError('Failed to fetch patients');
    }
};

  return (
    <Box sx={{ backgroundColor: '#f2f6fb', minHeight: '100vh', padding: 4, fontSize: '0.9rem' }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Front Desk Dashboard
      </Typography>
      <Typography variant="subtitle1" gutterBottom>
        Welcome back, Taylor Reed
      </Typography>

      <Grid container spacing={2} mb={4}>
        {summaryData.map((item, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <SummaryCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Typography variant="h6" gutterBottom>
        Today's Schedule
      </Typography>
      <ScheduleTable schedule={scheduleData} />

      <Typography variant="h6" gutterBottom>
        Doctor Availability
      </Typography>
      <Grid container spacing={2}>
        {doctorsData.map((doctor, idx) => (
          <Grid item xs={12} sm={6} md={4} key={idx}>
            <DoctorCard doctor={doctor} onClick={handleCardClick} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FrontDeskDashboard;
