import React from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Button,
  Grid,
} from '@mui/material';
import { Search, Add } from '@mui/icons-material';
import PrescriptionCard from '../components/DoctorPrescriptionCard'; // Adjust path as needed

const PrescriptionsDashboard = () => {
  const prescriptions = [
    {
      name: 'Lisinopril',
      status: 'Active',
      doctor: 'Patient p1',
      date: '2025-01-15',
      dosage: '10mg, Once daily, for 3 months',
      instructions: 'Take in the morning with food. Avoid alcohol.',
      symptoms: 'Headache, Nausea',
    },
    // Add more prescriptions if needed
  ];

  return (
    <Box sx={{ backgroundColor: '#f2f6fb', minHeight: '100vh', p: 4, fontSize: '0.9rem' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" fontWeight="bold">
          AI suggested Prescriptions
        </Typography>
        <Button variant="contained" color="primary" startIcon={<Add />} sx={{ backgroundColor: '#0097a7' }}>
          Modify Prescription
        </Button>
      </Box>

      <Box display="flex" gap={2} mb={4}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search Prescriptions..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        <Select defaultValue="All Patients" sx={{ minWidth: 150 }}>
          <MenuItem value="All Patients">All Patients</MenuItem>
          <MenuItem value="p1">p1</MenuItem>
          <MenuItem value="p2">p2</MenuItem>
        </Select>
      </Box>

      <Grid container spacing={2}>
        {prescriptions.map((prescription, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <PrescriptionCard
              name={prescription.name}
              status={prescription.status}
              doctor={prescription.doctor}
              date={prescription.date}
              dosage={prescription.dosage}
              instructions={prescription.instructions}
              symptoms={prescription.symptoms}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default PrescriptionsDashboard;
