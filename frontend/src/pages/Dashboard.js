import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';
import FavoriteIcon from '@mui/icons-material/Favorite';
import DescriptionIcon from '@mui/icons-material/Description';

import SummaryCard from '../components/Common/SummaryCard';
import AppointmentCard from '../components/Common/AppointmentCard';
import PrescriptionCard from '../components/PrescriptionCard';
import AppointmentHistoryTable from '../components/AppointmentHistoryTable';

import { dashboardService } from '../services/api/dashboardService'; // Adjust path as needed

const Dashboard = () => {
  // State for all data
  const [overview, setOverview] = useState({
    appointments: 0,
    prescriptions: 0,
    doctors: 0,
    visits: 0,
  });

  const [upcomingAppointment, setUpcomingAppointment] = useState(null);
  const [activePrescription, setActivePrescription] = useState(null);
  const [appointmentHistory, setAppointmentHistory] = useState([]);

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const overviewStats = await dashboardService.getOverviewStats();
        setOverview({
          appointments: overviewStats.totalAppointments,
          prescriptions: overviewStats.activePrescriptions,
          doctors: overviewStats.doctorsSeen,
          visits: overviewStats.totalVisits,
        });

        const appointmentData = await dashboardService.getAppointmentStats();
        setUpcomingAppointment(appointmentData.upcoming[0] || null);
        setAppointmentHistory(appointmentData.history || []);

        const prescriptionData = await dashboardService.getPatientStats();
        setActivePrescription(prescriptionData.active[0] || null);
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <Box sx={{ p: 3, m: 0, bgcolor: '#f2f6fb', minHeight: '100vh' }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Patient Dashboard
      </Typography>
      <Typography variant="subtitle1" gutterBottom>
        Welcome back, Alex Morgan
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<CalendarMonthIcon />}
            label="Appointments"
            value={overview.appointments}
            color="#00bcd4"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<DescriptionIcon />}
            label="Active Prescriptions"
            value={overview.prescriptions}
            color="#009688"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<PeopleIcon />}
            label="Doctors Seen"
            value={overview.doctors}
            color="#2979ff"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<FavoriteIcon />}
            label="Total Visits"
            value={overview.visits}
            color="#651fff"
          />
        </Grid>
      </Grid>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Upcoming Appointments
      </Typography>
      {upcomingAppointment ? (
        <AppointmentCard
          title={upcomingAppointment.reason}
          patient={upcomingAppointment.doctor}
          date={upcomingAppointment.date}
          time={upcomingAppointment.time}
          status={upcomingAppointment.status}
        />
      ) : (
        <Typography variant="body1">No upcoming appointments.</Typography>
      )}

      <Box mt={3}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Active Prescriptions
        </Typography>
        {activePrescription ? (
          <PrescriptionCard
            name={activePrescription.name}
            status={activePrescription.status}
            doctor={activePrescription.doctor}
            date={activePrescription.date}
            dosage={activePrescription.dosage}
            instructions={activePrescription.instructions}
          />
        ) : (
          <Typography variant="body1">No active prescriptions.</Typography>
        )}
      </Box>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Appointment History
      </Typography>
      <AppointmentHistoryTable appointments={appointmentHistory} />
    </Box>
  );
};

export default Dashboard;
