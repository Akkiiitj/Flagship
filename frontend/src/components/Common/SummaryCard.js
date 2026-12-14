import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const SummaryCard = ({ icon, label, value, color }) => (
  <Card sx={{ background: color, color: '#fff' }}>
    <CardContent>
      <Box display="flex" alignItems="center">
        <Box mr={2}>{icon}</Box>
        <Box>
          <Typography>{label}</Typography>
          <Typography variant="h6">{value}</Typography>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default SummaryCard;
