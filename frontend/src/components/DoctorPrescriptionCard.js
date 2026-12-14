import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Divider,
  Button,
  TextField,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DescriptionIcon from '@mui/icons-material/Description';

const PrescriptionCard = ({ name, status, doctor, date, dosage, instructions, symptoms }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(name);
  const [editedDosage, setEditedDosage] = useState(dosage);
  const [editedInstructions, setEditedInstructions] = useState(instructions);

  const handleSave = () => {
    setIsEditing(false);
    // You can optionally add a callback or API call here
  };

  return (
    <Card sx={{ mb: 4, maxWidth: 600 }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight="bold">
          {isEditing ? (
            <TextField
              fullWidth
              size="small"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
            />
          ) : (
            editedName
          )}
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
          {isEditing ? (
            <TextField
              fullWidth
              size="small"
              value={editedDosage}
              onChange={(e) => setEditedDosage(e.target.value)}
            />
          ) : (
            <Typography variant="body2">{editedDosage}</Typography>
          )}
        </Box>

        <Box display="flex" alignItems="center" gap={1} mt={1}>
          <DescriptionIcon fontSize="small" />
          <Typography variant="body2">{symptoms}</Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="body2" mb={1}>
          <strong>Instructions:</strong>
        </Typography>
        {isEditing ? (
          <TextField
            fullWidth
            multiline
            size="small"
            value={editedInstructions}
            onChange={(e) => setEditedInstructions(e.target.value)}
          />
        ) : (
          <Typography variant="body2">{editedInstructions}</Typography>
        )}
      </CardContent>

      <Button
        variant="contained"
        sx={{
          borderRadius: 0,
          width: '100%',
          backgroundColor: '#0097a7',
          '&:hover': { backgroundColor: '#007e91' },
        }}
        onClick={isEditing ? handleSave : () => setIsEditing(true)}
      >
        {isEditing ? 'Save' : 'Modify'}
      </Button>
    </Card>
  );
};

export default PrescriptionCard;
