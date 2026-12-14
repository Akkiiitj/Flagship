import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import AppointmentCard from '../components/Common/AppointmentCard';
import EmptyAppointments from '../components/EmptyAppointments';

const mockAppointments = [
  {
    id: 1,
    title: 'Follow-up on hypertension',
    patient: 'Sarah Johnson',
    date: '2025-05-10',
    time: '10:00 - 10:30',
    status: 'Scheduled',
    type: 'upcoming',
  },
  // Add more appointments as needed
];

const AppointmentsPage = () => {
  const [filter, setFilter] = useState('all');

  const handleFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setFilter(newFilter);
    }
  };

  const filteredAppointments =
    filter === 'all'
      ? mockAppointments
      : mockAppointments.filter((appt) => appt.type === filter);

  return (
    <Box sx={{ backgroundColor: '#f4faff', minHeight: '100vh', p: 4 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h5" fontWeight="bold">
          My Appointments
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Add />}
          sx={{ textTransform: 'none', borderRadius: 2 }}
        >
          Book Appointment
        </Button>
      </Box>

      {/* Filter Tabs */}
      <ToggleButtonGroup
        value={filter}
        exclusive
        onChange={handleFilterChange}
        sx={{ mb: 3 }}
      >
        <ToggleButton value="upcoming" sx={{ textTransform: 'none' }}>
          Upcoming
        </ToggleButton>
        <ToggleButton value="past" sx={{ textTransform: 'none' }}>
          Past
        </ToggleButton>
        <ToggleButton value="all" sx={{ textTransform: 'none' }}>
          All
        </ToggleButton>
      </ToggleButtonGroup>

      {/* Appointments List */}
      {filteredAppointments.length > 0 ? (
        filteredAppointments.map((appointment) => (
          <Box key={appointment.id} mb={2}>
            <AppointmentCard {...appointment} />
          </Box>
        ))
      ) : (
        <EmptyAppointments filter={filter} />
      )}
    </Box>
  );
};

export default AppointmentsPage;
