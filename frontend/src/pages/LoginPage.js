import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const navigate = useNavigate();

  const handleEmail = (e) => setEmail(e.target.value);
  const handlePassword = (e) => setPassword(e.target.value);
  const handleRole = (e) => setRole(e.target.value);

  const handleSubmit = () => {
    if (email === '' || password === '' || role === '') {
      alert('Please fill all the fields');
    } else {
      const user = { email, password, role };
      sessionStorage.setItem('user', JSON.stringify(user));
      if (role === 'patient') {
        alert('Login successful');
        navigate('/dashboard');
      } else if (role === 'frontdesk')  {
        alert('Login successful');
        navigate('/frontdeskdashboard');
      }
      else if (role === 'doctor') {
        alert('Login successful');
        navigate('/doctordashboard');
      }
    }

  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f9fafb',
        padding: '1rem',
      }}
    >
      <Box textAlign="center" mb={4}>
        <Typography variant="h3" fontWeight="bold" color="#1976d2">
        OPD Automation
        </Typography>
        <Typography variant="body1" color="#dc004e" mt={1}>
          Sign in to access your healthcare portal
        </Typography>
      </Box>

      <Box
        sx={{
          backgroundColor: 'white',
          padding: '2.5rem',
          borderRadius: '12px',
          boxShadow: 3,
          width: '100%',
        }}
      >
        <TextField
          fullWidth
          label="Email"
          value={email}
          onChange={handleEmail}
          variant="outlined"
          margin="normal"
          required
        />

        <TextField
          fullWidth
          label="Password"
          type="password"
          value={password}
          onChange={handlePassword}
          variant="outlined"
          margin="normal"
          required
        />

        <FormControl fullWidth variant="outlined" margin="normal" required>
          <InputLabel>Role</InputLabel>
          <Select value={role} onChange={handleRole} label="Role">
            <MenuItem value="">
              <em>Select Role</em>
            </MenuItem>
            <MenuItem value="patient">Patient</MenuItem>
            <MenuItem value="frontdesk">FrontDesk</MenuItem>
            <MenuItem value="doctor">Doctor</MenuItem>
          </Select>
        </FormControl>

        <Button
          fullWidth
          variant="contained"
          onClick={handleSubmit}
          sx={{
            backgroundColor: '#0891b2',
            '&:hover': {
              backgroundColor: '#1976d2',
            },
            mt: 2,
            fontWeight: 600,
          }}
        >
          Sign in
        </Button>
      </Box>
    </Container>
  );
}

export default Login;
