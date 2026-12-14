import React from 'react';
import { Typography } from '@mui/material';

const DashboardHeader = ({ title, subtitle }) => (
  <>
    <Typography variant="h5" fontWeight="bold" gutterBottom>{title}</Typography>
    <Typography variant="subtitle1" gutterBottom>{subtitle}</Typography>
  </>
);

export default DashboardHeader;
