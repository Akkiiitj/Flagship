import React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Button, Card } from '@mui/material';
import { CardContent, Typography, Box, Avatar} from '@mui/material';

export const ScheduleTable = ({ schedule }) => (
  <Card sx={{ mb: 4 }}>
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>TIME</TableCell>
            <TableCell>PATIENT</TableCell>
            <TableCell>DOCTOR</TableCell>
            <TableCell>REASON</TableCell>
            <TableCell>STATUS</TableCell>
            <TableCell>ACTIONS</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {schedule.map((row, idx) => (
            <TableRow key={idx}>
              <TableCell>{row.time}</TableCell>
              <TableCell><b>{row.patient}</b></TableCell>
              <TableCell>{row.doctor}</TableCell>
              <TableCell>{row.reason}</TableCell>
              <TableCell>
                <Chip label={row.status} color={row.statusColor} variant="outlined" />
              </TableCell>
              <TableCell>
                <Button size="small">Check in</Button>
                <Button size="small" color="error">Cancel</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Card>
);

export const DoctorCard = ({ doctor, onClick }) => (
    <Card onClick={onClick} sx={{ transition: '0.2s', cursor: 'pointer' }}>
      <CardContent>
        <Box display="flex" alignItems="center">
          <Avatar src={doctor.img} alt={doctor.name} sx={{ width: 56, height: 56, mr: 2 }} />
          <Box>
            <Typography variant="subtitle1" fontWeight="bold">{doctor.name}</Typography>
            <Typography variant="body2" color="textSecondary">{doctor.specialty}</Typography>
            <Chip label={doctor.status} color={doctor.statusColor} size="small" sx={{ mt: 1 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );


