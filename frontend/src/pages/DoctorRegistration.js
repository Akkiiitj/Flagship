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
    FormControl,
    InputLabel,
    Select,
} from '@mui/material';
import { doctorService } from '../services/api/doctorService';

const specializations = [
    'Cardiology',
    'Dermatology',
    'Endocrinology',
    'Gastroenterology',
    'Neurology',
    'Oncology',
    'Pediatrics',
    'Psychiatry',
    'Radiology',
    'Urology'
];

function DoctorRegistration() {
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
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [availableSpecializations, setAvailableSpecializations] = useState(specializations);

    // useEffect(() => {
    //     const fetchSpecializations = async () => {
    //         try {
    //             const specializations = await doctorService.getDoctorSpecializations();
    //             setAvailableSpecializations(specializations);
    //         } catch (err) {
    //             setError('Failed to fetch specializations');
    //         }
    //     };
    //     fetchSpecializations();
    // }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await doctorService.createDoctor(formData);
            setSuccess('Doctor registered successfully!');
            setError('');
            // Reset form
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
            });
        } catch (err) {
            console.log("err", err);
            const errorDetails = err.response?.data?.detail;
        
            if (Array.isArray(errorDetails)) {
                const messages = errorDetails
                    .map((e) => {
                        // Defensive check for e.loc and e.msg
                        const loc = Array.isArray(e.loc) ? e.loc.join('.') : 'unknown';
                        const msg = e.msg || 'Unknown error';
                        return `${loc}: ${msg}`;
                    })
                    .join('\n');
                setError(messages);
            } else if (typeof errorDetails === 'string') {
                setError(errorDetails);
            } else if (typeof err.message === 'string') {
                // fallback to generic error message from Error object
                setError(err.message);
            } else {
                setError('Error registering doctor');
            }
            setSuccess('');
        }
        console.log('error state:', error);
        console.log('error type:', typeof error);
};  

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Doctor Registration
            </Typography>
            
            {error && (
                <Alert severity="error" sx={{ mb: 2,  whiteSpace: 'pre-line' }}>
                    {error}
                </Alert>
            )}
            
            {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {success}
                </Alert>
            )}

            <Paper sx={{ p: 3 }}>
                <form onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                required
                                fullWidth
                                label="First Name"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                required
                                fullWidth
                                label="Last Name"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                required
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                required
                                fullWidth
                                label="Phone Number"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth required>
                                <InputLabel>Specialization</InputLabel>
                                <Select
                                    name="specialization"
                                    value={formData.specialization}
                                    onChange={handleChange}
                                    label="Specialization"
                                >
                                    {availableSpecializations.map((spec) => (
                                        <MenuItem key={spec} value={spec}>
                                            {spec}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                required
                                fullWidth
                                label="License Number"
                                name="license_number"
                                value={formData.license_number}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                required
                                fullWidth
                                label="Years of Experience"
                                name="years_of_experience"
                                type="number"
                                value={formData.years_of_experience}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                required
                                fullWidth
                                label="Qualification"
                                name="qualification"
                                value={formData.qualification}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Address"
                                name="address"
                                multiline
                                rows={2}
                                value={formData.address}
                                onChange={handleChange}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                size="large"
                            >
                                Register Doctor
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </Paper>
        </Box>
    );
}

export default DoctorRegistration; 