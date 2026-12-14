import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Divider,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DescriptionIcon from '@mui/icons-material/Description';

const PrescriptionCard = ({ name, status, doctor, date, dosage, instructions, symptoms }) => (
  <Card sx={{ mb: 4, maxWidth: 600 }}>
    <CardContent>
      <Typography variant="subtitle1" fontWeight="bold">
        {name}
        <Chip label={status} size="small" color="success" sx={{ ml: 1 }} />
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Prescribed : {doctor}
      </Typography>
      <Box display="flex" alignItems="center" gap={1} mt={1}>
        <CalendarMonthIcon fontSize="small" />
        <Typography variant="body2">Prescribed on: {date}</Typography>
      </Box>
      <Box display="flex" alignItems="center" gap={1} mt={1}>
        <DescriptionIcon fontSize="small" />
        <Typography variant="body2">{dosage}</Typography>
      </Box>
      <Box display="flex" alignItems="center" gap={1} mt={1}>
        <DescriptionIcon fontSize="small" />
        <Typography variant="body2">{symptoms}</Typography>
      </Box>
      <Divider sx={{ my: 2 }} />
      <Typography variant="body2">
        <strong>Instructions:</strong> {instructions}
      </Typography>
    </CardContent>
  </Card>
);

export default PrescriptionCard;
