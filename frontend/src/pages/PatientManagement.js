import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  MenuItem,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Tooltip,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { patientService } from '../services/api/patientService';
import { ROLES } from '../config/environment';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
  background: 'linear-gradient(145deg, #ffffff, #f5f5f5)',
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(2),
  textTransform: 'none',
  padding: theme.spacing(1.5),
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  '&:hover': {
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)',
  },
}));
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const genders = ['M', 'F', 'Other'];

function PatientManagement() {
  const [patients, setPatients] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: '',
    phone: '',
    email: '',
    address: '',
    medical_history: '',
    blood_group: '',
    password: 'abcdefcdws',
  });

  useEffect(() => {
    fetchPatients();
  }, [page, rowsPerPage]);

  const fetchPatients = async () => {
    try {
      const data = await patientService.getAllPatients(page + 1, rowsPerPage);
      const sortedData = [...data].sort((a, b) => a.id - b.id)
      setPatients(sortedData);
    } catch (err) {
      setError('Failed to fetch doctors');
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDialog = (patient = null) => {
    if (patient) {
      setSelectedPatient(patient);
      setFormData({
        first_name: patient.first_name,
        last_name: patient.last_name,
        email: patient.email,
        phone: patient.phone,
        date_of_birth: patient.date_of_birth,
        gender: patient.gender,
        address: patient.address,
        medical_history: patient.medical_history,
        blood_group: patient.blood_group,
        password: 'abcdefcdws'
      });
    } else {
      setSelectedPatient(null);
      setFormData({
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: '',
        phone: '',
        email: '',
        address: '',
        medical_history: '',
        blood_group: '',
        password: 'abcdefcdws',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedPatient(null);
    setFormData({
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: '',
        phone: '',
        email: '',
        address: '',
        medical_history: '',
        blood_group: '',
        password: 'abcdefcdws',
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedPatient) {
        await patientService.updatePatient(selectedPatient.id, formData);
        setSuccess('Patient updated successfully');
      } else {
        await patientService.createPatient(formData);
        setSuccess('Patient created successfully');
      }
      handleCloseDialog();
      // fetchDoctors();
      setError('');
    } catch (err) {
      console.log("err",err)
      const errorDetails = err.response?.data?.detail;
      if (Array.isArray(errorDetails)) {
        // Convert array of error objects into readable string messages
        const messages = errorDetails
          .map((e) => `${e.loc.join('.')} : ${e.msg}`)
          .join('; ');
        setError(messages);
      } else {
        setError(err.response?.data?.detail || 'Error registering');
      }
      setSuccess('');
    }
  };

  const handleDelete = async (id) => {
    try {
      await patientService.deletePatient(id);
      setSuccess('deleted successfully');
      fetchPatients();
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error deleting patients');
      setSuccess('');
    }
  };

//   const handleToggleStatus = async (id, currentStatus) => {
//     try {
//       await patientService.updatePatient(id, { is_available: !currentStatus });
  
//       setDoctors((prevDoctors) =>
//         prevDoctors.map((doc) =>
//           doc.id === id ? { ...doc, is_available: !currentStatus } : doc
//         )
//       );
  
//       setSuccess(`Doctor ${currentStatus ? 'deactivated' : 'activated'} successfully`);
//       setError('');
//     } catch (err) {
//       const errorDetail = err.response?.data?.detail;
    
//       // If it's an array of error objects, extract messages
//       if (Array.isArray(errorDetail)) {
//         const messages = errorDetail.map(e => e.msg).join(', ');
//         setError(messages);
//       } else if (typeof errorDetail === 'string') {
//         setError(errorDetail);
//       } else {
//         setError('Error updating doctor status');
//       }
    
//       setSuccess('');
//     }
    
//   };

  return (
    <Box sx={{ p: 3, bgcolor: '#e3f2fd', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Patient Management
        </Typography>
        <StyledButton
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Create Patient
        </StyledButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
          {success}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>DOB</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Medical History</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {patients.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell>{`${patient.first_name} ${patient.last_name}`}</TableCell>
                <TableCell>{patient.email}</TableCell>
                <TableCell>{patient.phone}</TableCell>
                <TableCell>{patient.date_of_birth}</TableCell>
                <TableCell>{patient.gender}</TableCell>
                <TableCell>{patient.address}</TableCell>
                <TableCell>{patient.medical_history}</TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton onClick={() => handleOpenDialog(patient)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton onClick={() => handleDelete(patient.id)}>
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
          count={patients.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>{selectedPatient ? 'Edit Patient' : 'Create Patient'}</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <TextField fullWidth label="First Name" name="first_name" value={formData.first_name} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Last Name" name="last_name" value={formData.last_name} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Phone Number" name="phone" value={formData.phone} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField
  fullWidth
  label="DOB"
  name="date_of_birth"
  type="date"
  value={formData.date_of_birth}
  onChange={handleInputChange}
  required
  sx={{ mt: 2 }}
  InputLabelProps={{ shrink: true }} // Important to show label with date picker
/>
            <TextField
  fullWidth
  select
  label="Gender"
  name="gender"
  value={formData.gender}
  onChange={handleInputChange}
  required
  sx={{ mt: 2 }}
>
  {genders.map((option) => (
    <MenuItem key={option} value={option}>
      {option}
    </MenuItem>
  ))}
</TextField>

            <TextField fullWidth label="Address" name="address" value={formData.address} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField
  fullWidth
  select
  label="Blood Group"
  name="blood_group"
  value={formData.blood_group}
  onChange={handleInputChange}
  required
  sx={{ mt: 2 }}
>
  {bloodGroups.map((option) => (
    <MenuItem key={option} value={option}>
      {option}
    </MenuItem>
  ))}
</TextField>

            <TextField fullWidth label="Medical History" name="medical_history" value={formData.medical_history} onChange={handleInputChange} required sx={{ mt: 2 }} />          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {selectedPatient ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default PatientManagement;
