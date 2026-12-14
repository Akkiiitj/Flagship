import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  IconButton,
  Tooltip,
  InputAdornment,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Search } from '@mui/icons-material';
import { prescriptionService } from '../services/api/prescriptionService';
import { doctorService } from '../services/api/doctorService';
import { patientService } from '../services/api/patientService';
import { PRESCRIPTION_STATUS, DATE_FORMATS } from '../config/environment';
import { format } from 'date-fns';
import { appointmentService } from '../services/api/appointmentService';

function PrescriptionManagement() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchText, setSearchText] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('All');

  const [formData, setFormData] = useState({
    // patient_id: '',
    // doctor_id: '',
    // appointment_id: '',
    // medication: '',
    // dosage: '',
    // frequency: '',
    // start_date: '',
    // end_date: '',
    status: PRESCRIPTION_STATUS.ACTIVE,
    ai_suggestion: ''
  });

  useEffect(() => {
    fetchAppointments();
    fetchPrescriptions();
    fetchDoctors();
    fetchPatients();
  }, [page, rowsPerPage]);

  const fetchAppointments = async () => {
    try {
        const data = await appointmentService.getAppointments(page + 1, rowsPerPage);
        setAppointments(data);
        console.log("data",data)
    } catch (err) {
        setError('Failed to fetch appointments');
        console.log("err",err)
    }
};

  const fetchPrescriptions = async () => {
    try {
      const data = await prescriptionService.getPrescriptions(page + 1, rowsPerPage);
      setPrescriptions(data);
    } catch (err) {
      setError('Failed to fetch prescriptions');
      console.log(err)
    }
  };

  const fetchDoctors = async () => {
    try {
      const data = await doctorService.getAllDoctors(page + 1, rowsPerPage);
      setDoctors(data);
    } catch (err) {
      setError('Failed to fetch doctors');
    }
  };

  const fetchPatients = async () => {
    try {
      const data = await patientService.getAllPatients(page + 1, rowsPerPage);
      setPatients(data);
    } catch (err) {
      setError('Failed to fetch patients');
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  const filteredPrescriptions = prescriptions.filter(prescription => {
    const patient = patients.find(p => p.id === prescription.patient_id);
    const patientName = patient ? `${patient.first_name} ${patient.last_name}`.toLowerCase() : '';
  
    const matchesSearch = searchText === '' || patientName.includes(searchText.toLowerCase());
    const matchesFilter = selectedPatientId === 'All' || prescription.patient_id === selectedPatientId;
  
    return matchesSearch && matchesFilter;
  });

  const handleOpenDialog = (prescription = null) => {
    if (prescription) {
      setSelectedPrescription(prescription);
      setFormData({
        // patient_id: prescription.patient_id,
        // doctor_id: prescription.doctor_id,
        // appointment_id: prescription.appointment_id,
        // medication: prescription.medication,
        // dosage: prescription.dosage,
        // frequency: prescription.frequency,
        // start_date: format(new Date(prescription.start_date), DATE_FORMATS.API),
        // end_date: format(new Date(prescription.end_date), DATE_FORMATS.API),
        status: prescription.status,
        ai_suggestion: prescription.ai_suggestion
      });
    } else {
      setSelectedPrescription(null);
      setFormData({
        // patient_id: '',
        // doctor_id: '',
        // medication: '',
        // dosage: '',
        // frequency: '',
        // start_date: '',
        // end_date: '',
        status: PRESCRIPTION_STATUS.ACTIVE,
        ai_suggestion: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedPrescription(null);
    setFormData({
      // patient_id: '',
      // doctor_id: '',
      // medication: '',
      // dosage: '',
      // frequency: '',
      // start_date: '',
      // end_date: '',
      status: PRESCRIPTION_STATUS.ACTIVE,
      ai_suggestion: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedPrescription) {
        await prescriptionService.updatePrescription(selectedPrescription.id, formData);
        setSuccess('Prescription updated successfully');
      } else {
        await prescriptionService.createPrescription(formData);
        setSuccess('Prescription created successfully');
      }
      handleCloseDialog();
      fetchPrescriptions();
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error saving prescription');
      setSuccess('');
    }
  };

  const handleDelete = async (id) => {
    try {
      await prescriptionService.deletePrescription(id);
      setSuccess('Prescription deleted successfully');
      fetchPrescriptions();
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error deleting prescription');
      setSuccess('');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Prescription Management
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


      <Box display="flex" gap={2} mb={4}>
  <TextField
    fullWidth
    variant="outlined"
    placeholder="Search Patient Name..."
    value={searchText}
    onChange={(e) => setSearchText(e.target.value)}
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <Search />
        </InputAdornment>
      ),
    }}
  />
  <FormControl sx={{ minWidth: 200 }}>
    <InputLabel>Filter by Patient</InputLabel>
    <Select
      value={selectedPatientId}
      onChange={(e) => setSelectedPatientId(e.target.value)}
    >
      <MenuItem value="All">All Patients</MenuItem>
      {patients.map((patient) => (
        <MenuItem key={patient.id} value={patient.id}>
          {patient.first_name} {patient.last_name}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Box>


      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Appointment id</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Doctor</TableCell>
              <TableCell>Symptoms</TableCell>
              {/* <TableCell>Medication</TableCell>
              <TableCell>Dosage</TableCell>
              <TableCell>Frequency</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>End Date</TableCell> */}
              <TableCell>Status</TableCell>
              <TableCell>AI-Suggestion</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
  {filteredPrescriptions.map((prescription) => (
    <TableRow key={prescription.id}>
      <TableCell>{prescription.appointment_id}</TableCell>
      <TableCell>
        {patients.find(p => p.id === prescription.patient_id)
          ? `${patients.find(p => p.id === prescription.patient_id).first_name} ${patients.find(p => p.id === prescription.patient_id).last_name}`
          : 'Unknown'}
      </TableCell>
      <TableCell>
        {doctors.find(d => d.id === prescription.doctor_id)
          ? `${doctors.find(d => d.id === prescription.doctor_id).first_name} ${doctors.find(d => d.id === prescription.doctor_id).last_name}`
          : 'Unknown'}
      </TableCell>
      <TableCell>
        {appointments.find(a => a.id === prescription.appointment_id)
          ? `${appointments.find(a => a.id === prescription.appointment_id).reason}`
          : 'Unknown'}
      </TableCell>
      <TableCell>{prescription.status}</TableCell>
      <TableCell>{prescription.ai_suggestion}</TableCell>
      <TableCell>
        <Tooltip title="Edit">
          <IconButton onClick={() => handleOpenDialog(prescription)}>
            <EditIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete">
          <IconButton onClick={() => handleDelete(prescription.id)}>
            <DeleteIcon />
          </IconButton>
        </Tooltip>


      </TableCell>
    </TableRow>
  ))}
</TableBody>

        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={prescriptions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>
          {selectedPrescription ? 'Edit Prescription' : 'Create Prescription'}
        </DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit}>

            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Status</InputLabel>
              <Select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                required
              >
                {Object.values(PRESCRIPTION_STATUS).map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              multiline
              rows={4}
              name="ai_suggestion"
              value={formData.ai_suggestion}
              onChange={handleInputChange}
              sx={{ mt: 2 }}
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {selectedPrescription ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default PrescriptionManagement; 