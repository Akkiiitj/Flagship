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

function PrescriptionView() {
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
  const [selectedAppointmentId, setSelectedAppointmentId] = useState('All');
  const [targetLang, setTargetLang] = useState("en_XX");  // Default to English
  const [translating, setTranslating] = useState(false);
  const [rowTargetLangs, setRowTargetLangs] = useState({});    // rowId -> lang
  const [translatingRows, setTranslatingRows] = useState({});  // rowId -> bool

  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_id: '',
    // medication: '',
    // dosage: '',
    // frequency: '',
    // start_date: '',
    // end_date: '',
    status: PRESCRIPTION_STATUS.ACTIVE,
    ai_suggestion: ''
  });
  const languageOptions = [
    { label: 'English', value: 'en_XX' },
    { label: 'French', value: 'fr_XX' },
    { label: 'Hindi', value: 'hi_IN' },
    { label: 'Arabic', value: 'ar_AR' },
    { label: 'Bengali', value: 'bn_IN' },
    { label: 'Telugu', value: 'te_IN' },
    { label: 'Malyalam', value: 'ml_IN' },
    { label: 'Marathi', value: 'mr_IN' },
    { label: 'Tamil', value: 'ta_IN' },
    { label: 'Urdu', value: 'ur_PK' },
  ];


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
    const appointment = appointments.find(a => a.id === prescription.appointment_id);
    if (!appointment) return false;
    const id = appointment.id;
  
    const matchesSearch = searchText === '' || id.toString().includes(searchText);
    const matchesFilter = selectedAppointmentId === 'All' || prescription.appointment_id === selectedAppointmentId;
  
    return matchesSearch && matchesFilter;
  });
  
  const handleTranslate = async (rowId, currentText) => {
    setTranslatingRows(prev => ({ ...prev, [rowId]: true }));
    const selectedLang = rowTargetLangs[rowId] || 'en_XX';
  
    try {
      const result = await prescriptionService.translatePrescription(
        currentText,
        'en_XX',
        selectedLang
      );
  
      // Update the translated ai_suggestion in prescriptions state
      setPrescriptions(prev =>
        prev.map(p =>
          p.id === rowId ? { ...p, ai_suggestion: result.translated_text } : p
        )
      );
    } catch (err) {
      console.error("Translation error:", err);
    } finally {
      setTranslatingRows(prev => ({ ...prev, [rowId]: false }));
    }
  };
  
  const handleOpenDialog = (prescription = null) => {
    if (prescription) {
      setSelectedPrescription(prescription);
      setFormData({
        patient_id: prescription.patient_id,
        doctor_id: prescription.doctor_id,
        appointment_id: prescription.appointment_id,
        medication: prescription.medication,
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
        patient_id: '',
        doctor_id: '',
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
      patient_id: '',
      doctor_id: '',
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
        View my Prescriptions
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

      {/* <Button
        variant="contained"
        color="primary"
        onClick={() => handleOpenDialog()}
        sx={{ mb: 2 }}
      >
        Create Prescription
      </Button> */}
      <Box display="flex" gap={2} mb={4}>
  <TextField
    fullWidth
    variant="outlined"
    placeholder="Search Appointment ID.."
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
    <InputLabel>Filter by Appointment ID</InputLabel>
    <Select
      value={selectedAppointmentId}
      onChange={(e) => setSelectedAppointmentId(e.target.value)}
    >
      <MenuItem value="All">All Appointments</MenuItem>
      {appointments.map((appointment) => (
        <MenuItem key={appointment.id} value={appointment.id}>
          {appointment.id}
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
              <TableCell>Prescription</TableCell>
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
        {/* <Tooltip title="Edit">
          <IconButton onClick={() => handleOpenDialog(prescription)}>
            <EditIcon />
          </IconButton>
        </Tooltip> */}
        <Tooltip title="Delete">
          <IconButton onClick={() => handleDelete(prescription.id)}>
            <DeleteIcon />
          </IconButton>
        </Tooltip>
        <FormControl size="small" sx={{ minWidth: 120, mr: 1 }}>
  <Select
    value={rowTargetLangs[prescription.id] || 'en_XX'}
    onChange={(e) =>
      setRowTargetLangs((prev) => ({
        ...prev,
        [prescription.id]: e.target.value
      }))
    }
  >
    {languageOptions.map((lang) => (
      <MenuItem key={lang.value} value={lang.value}>
        {lang.label}
      </MenuItem>
    ))}
  </Select>
</FormControl>

<Button
  variant="outlined"
  size="small"
  onClick={() => handleTranslate(prescription.id, prescription.ai_suggestion)}
  disabled={!!translatingRows[prescription.id]}
>
  {translatingRows[prescription.id] ? 'Translating...' : 'Translate'}
</Button>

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
              <InputLabel>Patient</InputLabel>
              <Select
                name="patient_id"
                value={formData.patient_id}
                onChange={handleInputChange}
                required
              >
                {patients.map((patient) => (
                  <MenuItem key={patient.id} value={patient.id}>
                    {patient.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Doctor</InputLabel>
              <Select
                name="doctor_id"
                value={formData.doctor_id}
                onChange={handleInputChange}
                required
              >
                {doctors.map((doctor) => (
                  <MenuItem key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Medication"
              name="medication"
              value={formData.medication}
              onChange={handleInputChange}
              required
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Dosage"
              name="dosage"
              value={formData.dosage}
              onChange={handleInputChange}
              required
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Frequency"
              name="frequency"
              value={formData.frequency}
              onChange={handleInputChange}
              required
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleInputChange}
              required
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleInputChange}
              required
              sx={{ mt: 2 }}
            />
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
              name="notes"
              value={formData.notes}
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

export default PrescriptionView; 