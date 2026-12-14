import { Box, Typography, Grid, Paper } from "@mui/material";
import SummaryCard from "../components/Common/SummaryCard";
import AppointmentCard from "../components/Common/AppointmentCard";
import PatientTable from "../components/PatientTable";
import { EventNote, CheckCircle, GroupAdd } from '@mui/icons-material';
const DoctorDashboard = () => {
  const stats = [
    { label: "Today's Appointments", value: 1, icon: <EventNote />, color: '#00bcd4' },
    { label: 'Upcoming Appointments', value: 1, icon: <EventNote />, color: '#009688' },
    { label: 'Patients Waiting', value: 2, icon: <GroupAdd />, color: '#2979ff' },
    { label: 'Completed Procedures', value: 2, icon: <CheckCircle />, color: '#673ab7' },
  ];

  const patients = [
    { name: "Alex Morgan", lastVisit: "2025-01-15", diagnosis: "Hypertension", status: "Active" },
    { name: "Jamie Wilson", lastVisit: "2025-02-20", diagnosis: "Migraine", status: "Active" },
  ];

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight="bold" mb={1}>
        Doctor Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Welcome back, Dr. Sarah
      </Typography>

      <Grid container spacing={2} mb={4}>
        {stats.map((stat, index) => (
          <Grid item key={index}>
            <SummaryCard {...stat} />
          </Grid>
        ))}
      </Grid>

      <Box mb={4}>
        <Typography variant="h6" mb={2}>
          Today's Appointments
        </Typography>
        <AppointmentCard
          title="Follow-up on hypertension"
          patient="Alex Morgan"
          date="2025-05-10"
          time="10:00 - 10:30"
          status="Scheduled"
        />
      </Box>

      <Box mb={4}>
        <Typography variant="h6" mb={2}>
          Upcoming Appointments
        </Typography>
        <Paper sx={{ p: 2 }}>
          <Typography color="text.secondary">
            No upcoming appointments scheduled.
          </Typography>
        </Paper>
      </Box>

      <Box>
        <Typography variant="h6" mb={2}>
          Recent Patients
        </Typography>
        <PatientTable patients={patients} />
      </Box>
    </Box>
  );
};

export default DoctorDashboard;
