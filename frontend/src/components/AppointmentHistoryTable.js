import React from 'react';
import {
  Card,
  CardContent,
  Grid,
  Typography,
  Chip,
  Divider,
} from '@mui/material';

const AppointmentHistoryTable = ({ appointments }) => (
  <Card>
    <CardContent>
      <Grid container spacing={2} sx={{ fontWeight: 'bold', mb: 1 }}>
        <Grid item xs={3}>Date</Grid>
        <Grid item xs={3}>Doctor</Grid>
        <Grid item xs={3}>Reason</Grid>
        <Grid item xs={3}>Status</Grid>
      </Grid>
      <Divider sx={{ mb: 2 }} />
      {appointments.map((appt, index) => (
        <Grid container spacing={2} key={index} sx={{ mb: 1 }}>
          <Grid item xs={3}>
            <Typography variant="body2">{appt.date}<br />{appt.time}</Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography variant="body2">{appt.doctor}</Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography variant="body2">{appt.reason}</Typography>
          </Grid>
          <Grid item xs={3}>
            <Chip label={appt.status} size="small" color="info" />
          </Grid>
        </Grid>
      ))}
    </CardContent>
  </Card>
);

export default AppointmentHistoryTable;
