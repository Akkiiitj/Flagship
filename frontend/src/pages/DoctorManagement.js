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
import { doctorService } from '../services/api/doctorService';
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

function DoctorManagement() {
  const [doctors, setDoctors] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    specialization: '',
    license_number: '',
    years_of_experience: '',
    qualification: '',
    address: '',
    role: ROLES.DOCTOR,
    is_available: true,
    password: 'abcdefcdws'
  });

  useEffect(() => {
    fetchDoctors();
  }, [page, rowsPerPage]);

  const fetchDoctors = async () => {
    try {
      const data = await doctorService.getAllDoctors(page + 1, rowsPerPage);
      const sortedData = [...data].sort((a, b) => a.id - b.id)
      setDoctors(sortedData);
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

  const handleOpenDialog = (doctor = null) => {
    if (doctor) {
      setSelectedDoctor(doctor);
      setFormData({
        first_name: doctor.first_name,
        last_name: doctor.last_name,
        email: doctor.email,
        phone: doctor.phone,
        specialization: doctor.specialization,
        license_number: doctor.license_number,
        years_of_experience: doctor.years_of_experience,
        qualification: doctor.qualification,
        address: doctor.address,
        role: doctor.role,
        is_available: doctor.is_available,
        password: 'abcdefcdws'
      });
    } else {
      setSelectedDoctor(null);
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        specialization: '',
        license_number: '',
        years_of_experience: '',
        qualification: '',
        address: '',
        role: ROLES.DOCTOR,
        is_available: true,
        password: 'abcdefcdws'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedDoctor(null);
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      specialization: '',
      license_number: '',
      years_of_experience: '',
      qualification: '',
      address: '',
      role: ROLES.DOCTOR,
      is_available: true,
      password: 'abcdefcdws'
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
      if (selectedDoctor) {
        await doctorService.updateDoctor(selectedDoctor.id, formData);
        setSuccess('Doctor updated successfully');
      } else {
        await doctorService.createDoctor(formData);
        setSuccess('Doctor created successfully');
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
        setError(err.response?.data?.detail || 'Error registering doctor');
      }
      setSuccess('');
    }
  };

  const handleDelete = async (id) => {
    try {
      await doctorService.deleteDoctor(id);
      setSuccess('Doctor deleted successfully');
      fetchDoctors();
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error deleting doctor');
      setSuccess('');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await doctorService.updateDoctor(id, { is_available: !currentStatus });
  
      setDoctors((prevDoctors) =>
        prevDoctors.map((doc) =>
          doc.id === id ? { ...doc, is_available: !currentStatus } : doc
        )
      );
  
      setSuccess(`Doctor ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      setError('');
    } catch (err) {
      const errorDetail = err.response?.data?.detail;
    
      // If it's an array of error objects, extract messages
      if (Array.isArray(errorDetail)) {
        const messages = errorDetail.map(e => e.msg).join(', ');
        setError(messages);
      } else if (typeof errorDetail === 'string') {
        setError(errorDetail);
      } else {
        setError('Error updating doctor status');
      }
    
      setSuccess('');
    }
    
  };

  return (
    <Box sx={{ p: 3, bgcolor: '#e3f2fd', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Doctor Management
        </Typography>
        <StyledButton
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Create Doctor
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
              <TableCell>Specialization</TableCell>
              <TableCell>License</TableCell>
              <TableCell>Experience</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {doctors.map((doctor) => (
              <TableRow key={doctor.id}>
                <TableCell>{`${doctor.first_name} ${doctor.last_name}`}</TableCell>
                <TableCell>{doctor.email}</TableCell>
                <TableCell>{doctor.phone}</TableCell>
                <TableCell>{doctor.specialization}</TableCell>
                <TableCell>{doctor.license_number}</TableCell>
                <TableCell>{doctor.years_of_experience}</TableCell>
                <TableCell>
                  <Chip
                    label={doctor.is_available ? 'Active' : 'Inactive'}
                    color={doctor.is_available ? 'success' : 'error'}
                    onClick={() => handleToggleStatus(doctor.id, doctor.is_available)}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton onClick={() => handleOpenDialog(doctor)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton onClick={() => handleDelete(doctor.id)}>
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
          count={doctors.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>{selectedDoctor ? 'Edit Doctor' : 'Create Doctor'}</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <TextField fullWidth label="First Name" name="first_name" value={formData.first_name} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Last Name" name="last_name" value={formData.last_name} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Phone Number" name="phone" value={formData.phone} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Specialization" name="specialization" value={formData.specialization} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="License Number" name="license_number" value={formData.license_number} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Years of Experience" name="years_of_experience" value={formData.years_of_experience} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Qualification" name="qualification" value={formData.qualification} onChange={handleInputChange} required sx={{ mt: 2 }} />
            <TextField fullWidth label="Address" name="address" multiline rows={2} value={formData.address} onChange={handleInputChange} sx={{ mt: 2 }} />
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {selectedDoctor ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default DoctorManagement;
