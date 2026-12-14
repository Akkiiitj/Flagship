import React from 'react';
import { Card, Typography, Button } from '@mui/material';
import { CalendarToday } from '@mui/icons-material';

const EmptyAppointments = ({ filter }) => (
  <Card
    sx={{
      mt: 2,
      p: 4,
      textAlign: 'center',
      borderRadius: 2,
      backgroundColor: '#fff',
      boxShadow: 1,
      maxWidth: 700,
      mx: 'auto',
    }}
  >
    <CalendarToday sx={{ fontSize: 48, color: 'grey.500', mb: 2 }} />
    <Typography variant="h6" fontWeight="bold">
      No appointments found
    </Typography>
    <Typography variant="body2" color="text.secondary" mb={2}>
      You have no {filter} appointments.
    </Typography>
    <Button
      variant="contained"
      color="primary"
      sx={{ textTransform: 'none', borderRadius: 2 }}
    >
      Book an Appointment
    </Button>
  </Card>
);

export default EmptyAppointments;
