import {
    Card,
    CardContent,
    Typography,
    Box,
    Chip,
  } from "@mui/material";
  import { CalendarToday, AccessTime } from "@mui/icons-material";
  
  const AppointmentCard = ({ title, patient, date, time, status }) => (
    <Card sx={{ maxWidth: 400 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle1" fontWeight={600}>
            {title}
          </Typography>
          <Chip label={status} color="info" size="small" />
        </Box>
        <Typography variant="body2" color="text.secondary" mt={1}>
          Patient: {patient}
        </Typography>
        <Box display="flex" alignItems="center" gap={1} mt={2}>
          <CalendarToday fontSize="small" />
          <Typography variant="body2">{date}</Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1} mt={1}>
          <AccessTime fontSize="small" />
          <Typography variant="body2">{time}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
  
  export default AppointmentCard;
  