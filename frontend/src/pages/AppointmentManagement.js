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
    Tooltip
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { appointmentService } from '../services/api/appointmentService';
import { doctorService } from '../services/api/doctorService';
import { patientService } from '../services/api/patientService';
import { APPOINTMENT_STATUS, DATE_FORMATS } from '../config/environment';
import { format } from 'date-fns';

function AppointmentManagement() {
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        patient_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: '',
        status: APPOINTMENT_STATUS.SCHEDULED,
        reason: ''
    });

    useEffect(() => {
        fetchAppointments();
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

    const fetchDoctors = async () => {
        try {
            const data = await doctorService.getAllDoctors();
            setDoctors(data);
        } catch (err) {
            setError('Failed to fetch doctors');
        }
    };

    const fetchPatients = async () => {
        try {
            const data = await patientService.getAllPatients();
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

    const handleOpenDialog = (appointment = null) => {
        if (appointment) {
            setSelectedAppointment(appointment);
            setFormData({
                patient_id: appointment.patient_id,
                doctor_id: appointment.doctor_id,
                appointment_date: format(new Date(appointment.appointment_date), DATE_FORMATS.API),
                appointment_time: appointment.appointment_time,
                status: appointment.status,
                reason: appointment.reason
            });
        } else {
            setSelectedAppointment(null);
            setFormData({
                patient_id: '',
                doctor_id: '',
                appointment_date: '',
                appointment_time: '',
                status: APPOINTMENT_STATUS.SCHEDULED,
                reason: ''
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedAppointment(null);
        setFormData({
            patient_id: '',
            doctor_id: '',
            appointment_date: '',
            appointment_time: '',
            status: APPOINTMENT_STATUS.SCHEDULED,
            reason: ''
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
            if (selectedAppointment) {
                await appointmentService.updateAppointment(selectedAppointment.id, formData);
                setSuccess('Appointment updated successfully');
            } else {
                await appointmentService.createAppointment(formData);
                setSuccess('Appointment created successfully');
            }
            handleCloseDialog();
            fetchAppointments();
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
              setError(err.response?.data?.detail || 'Error in saving appointment');
            }
            setSuccess('');
          }
    };

    const handleDelete = async (id) => {
        try {
            await appointmentService.deleteAppointment(id);
            setSuccess('Appointment deleted successfully');
            fetchAppointments();
            setError('');
        } catch (err) {
            setError(err.response?.data?.detail || 'Error deleting appointment');
            setSuccess('');
        }
    };

    return (
        <Box sx={{ backgroundColor: '#e3f2fd', minHeight: '100vh', p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                Appointment Management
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

            <Button
                variant="contained"
                color="primary"
                onClick={() => handleOpenDialog()}
                sx={{ mb: 2 }}
            >
                Create Appointment
            </Button>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Patient</TableCell>
                            <TableCell>Doctor</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Time</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>reason</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {appointments.map((appointment) => (
                            <TableRow key={appointment.id}>
                                <TableCell>
                                {patients.find(p => p.id === appointment.patient_id) ? 
  `${patients.find(p => p.id === appointment.patient_id).first_name} ${patients.find(p => p.id === appointment.patient_id).last_name}` 
  : 'Unknown'}
                                </TableCell>
                                <TableCell>
                                   {doctors.find(d => d.id === appointment.doctor_id) ? 
  `${doctors.find(d => d.id === appointment.doctor_id).first_name} ${doctors.find(d => d.id === appointment.doctor_id).last_name}` 
  : 'Unknown'}
                                </TableCell>
                                <TableCell>
                                    {format(new Date(appointment.appointment_date), DATE_FORMATS.DISPLAY)}
                                </TableCell>
                                <TableCell>{appointment.appointment_time}</TableCell>
                                <TableCell>{appointment.status}</TableCell>
                                <TableCell>{appointment.reason}</TableCell>
                                <TableCell>
                                    <Tooltip title="Edit">
                                        <IconButton onClick={() => handleOpenDialog(appointment)}>
                                            <EditIcon />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                        <IconButton onClick={() => handleDelete(appointment.id)}>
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
                    count={appointments.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>

            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle>
                    {selectedAppointment ? 'Edit Appointment' : 'Create Appointment'}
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
                                        {patient.first_name + ' ' + patient.last_name}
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
                                        {doctor.first_name + ' ' + doctor.last_name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField
                            fullWidth
                            type="date"
                            name="appointment_date"
                            value={formData.appointment_date}
                            onChange={handleInputChange}
                            required
                            sx={{ mt: 2 }}
                        />
                        <TextField
                            fullWidth
                            type="time"
                            name="appointment_time"
                            value={formData.appointment_time}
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
                                {Object.values(APPOINTMENT_STATUS).map((status) => (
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
                            name="reason"
                            value={formData.reason}
                            onChange={handleInputChange}
                            sx={{ mt: 2 }}
                        />
                    </form>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained" color="primary">
                        {selectedAppointment ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default AppointmentManagement;
