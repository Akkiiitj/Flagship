import {
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Paper,
    TableContainer,
    Chip,
  } from "@mui/material";
  
  const PatientTable = ({ patients }) => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Last Visit</TableCell>
            <TableCell>Diagnosis</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {patients.map((patient, index) => (
            <TableRow key={index}>
              <TableCell>{patient.name}</TableCell>
              <TableCell>{patient.lastVisit}</TableCell>
              <TableCell>{patient.diagnosis}</TableCell>
              <TableCell>
                <Chip label={patient.status} color="info" size="small" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
  
  export default PatientTable;
  