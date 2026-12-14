import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import axios from 'axios';

function AppointmentScheduling() {
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: null,
    reason: '',
    notes: '',
  });

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [queue, setQueue] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientsRes, doctorsRes] = await Promise.all([
          axios.get('http://localhost:8000/patients/'),
          axios.get('http://localhost:8000/doctors/'),
        ]);
        setPatients(patientsRes.data);
        setDoctors(doctorsRes.data);
      } catch (err) {
        setError('Error fetching data');
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.appointment_date) {
      fetchQueue();
    }
  }, [formData.appointment_date]);

  const fetchQueue = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/appointments/queue/${formData.appointment_date.toISOString()}`
      );
      setQueue(response.data);
    } catch (err) {
      setError('Error fetching queue');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      appointment_date: date
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/appointments/', {
        ...formData,
        appointment_date: formData.appointment_date.toISOString(),
      });
      setSuccess('Appointment scheduled successfully!');
      setError('');
      fetchQueue();
      setFormData({
        patient_id: '',
        doctor_id: '',
        appointment_date: null,
        reason: '',
        notes: '',
      });
    } catch (err) {
      setError(err.response?.data?.detail || 'Error scheduling appointment');
      setSuccess('');
    }
  };

  return (
    <Box sx={{ backgroundColor: '#E3F2FD', minHeight: '100vh', p: 3 }}>
      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Appointment Scheduling
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    select
                    label="Patient"
                    name="patient_id"
                    value={formData.patient_id}
                    onChange={handleChange}
                  >
                    {patients.map((patient) => (
                      <MenuItem key={patient.id} value={patient.id}>
                        {`${patient.first_name} ${patient.last_name}`}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    select
                    label="Doctor"
                    name="doctor_id"
                    value={formData.doctor_id}
                    onChange={handleChange}
                  >
                    {doctors.map((doctor) => (
                      <MenuItem key={doctor.id} value={doctor.id}>
                        {`Dr. ${doctor.first_name} ${doctor.last_name} - ${doctor.specialization}`}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DateTimePicker
                      label="Appointment Date & Time"
                      value={formData.appointment_date}
                      onChange={handleDateChange}
                      renderInput={(params) => <TextField {...params} fullWidth />}
                    />
                  </LocalizationProvider>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Reason for Visit"
                    name="reason"
                    multiline
                    rows={2}
                    value={formData.reason}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes"
                    name="notes"
                    multiline
                    rows={3}
                    value={formData.notes}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                  >
                    Schedule Appointment
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Today's Queue
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Queue #</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Time</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {queue.map((appointment) => (
                    <TableRow key={appointment.id}>
                      <TableCell>{appointment.queue_number}</TableCell>
                      <TableCell>
                        {patients.find(p => p.id === appointment.patient_id)?.first_name}{' '}
                        {patients.find(p => p.id === appointment.patient_id)?.last_name}
                      </TableCell>
                      <TableCell>
                        Dr. {doctors.find(d => d.id === appointment.doctor_id)?.first_name}{' '}
                        {doctors.find(d => d.id === appointment.doctor_id)?.last_name}
                      </TableCell>
                      <TableCell>
                        {new Date(appointment.appointment_date).toLocaleTimeString()}
                      </TableCell>
                      <TableCell>{appointment.status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default AppointmentScheduling;
