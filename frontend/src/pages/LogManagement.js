import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Typography,
    Chip,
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
    Grid,
    Card,
    CardContent,
    CircularProgress
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { format } from 'date-fns';
import { logService } from '../services/api/logService';

const StyledPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    margin: theme.spacing(3),
    borderRadius: theme.shape.borderRadius * 2,
    boxShadow: theme.shadows[3],
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    fontWeight: 'bold',
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
}));

const StatusChip = styled(Chip)(({ theme, status }) => ({
    backgroundColor: status === 'pending' ? theme.palette.warning.light :
        status === 'in_progress' ? theme.palette.info.light :
        status === 'completed' ? theme.palette.success.light :
        theme.palette.error.light,
    color: theme.palette.common.white,
}));

const PriorityChip = styled(Chip)(({ theme, priority }) => ({
    backgroundColor: priority === 'low' ? theme.palette.success.light :
        priority === 'medium' ? theme.palette.info.light :
        priority === 'high' ? theme.palette.warning.light :
        theme.palette.error.light,
    color: theme.palette.common.white,
}));

const formatTimestamp = (timestamp) => {
    if (!timestamp) return '—';
    try {
        return format(new Date(timestamp), 'PPpp');
    } catch {
        return String(timestamp);
    }
};

const LogManagement = () => {
    const [logs, setLogs] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedLog, setSelectedLog] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [notes, setNotes] = useState('');
    const [status, setStatus] = useState('');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        status: '',
        priority: '',
        source: ''
    });

    useEffect(() => {
        fetchLogs();
        fetchStats();
    }, [page, rowsPerPage, filters]);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const data = await logService.getLogs(
                page + 1,
                rowsPerPage,
                filters
            );
            setLogs(Array.isArray(data) ? data : (data?.items || []));
        } catch (error) {
            console.error('Error fetching logs:', error);
            setLogs([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const stats = await logService.getLogStats();
            setStats(stats);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleOpenDialog = (log) => {
        setSelectedLog(log);
        setStatus(log.status);
        setNotes(log.resolution_notes || '');
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedLog(null);
        setNotes('');
        setStatus('');
    };

    const handleUpdateLog = async () => {
        try {
            await logService.updateLogStatus(selectedLog.id, status, 'admin');
            if (notes) {
                await logService.addResolutionNotes(selectedLog.id, notes);
            }
            await Promise.all([fetchLogs(), fetchStats()]);
            handleCloseDialog();
        } catch (error) {
            console.error('Error updating log:', error);
        }
    };

    const handleFilterChange = (event) => {
        const { name, value } = event.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        setPage(0);
    };

    return (
        <Box sx={{ backgroundColor: '#e3f2fd', minHeight: '100vh', p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                Log Management
            </Typography>

            {stats && (
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Total Logs
                                </Typography>
                                <Typography variant="h4">
                                    {stats.total}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    {Object.entries(stats.by_status || {}).map(([status, count]) => (
                        <Grid item xs={12} md={3} key={status}>
                            <Card>
                                <CardContent>
                                    <Typography color="textSecondary" gutterBottom>
                                        {status.charAt(0).toUpperCase() + status.slice(1)}
                                    </Typography>
                                    <Typography variant="h4">
                                        {count}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <StyledPaper>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                name="status"
                                value={filters.status}
                                onChange={handleFilterChange}
                                label="Status"
                            >
                                <MenuItem value="">All</MenuItem>
                                <MenuItem value="pending">Pending</MenuItem>
                                <MenuItem value="in_progress">In Progress</MenuItem>
                                <MenuItem value="completed">Completed</MenuItem>
                                <MenuItem value="failed">Failed</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Priority</InputLabel>
                            <Select
                                name="priority"
                                value={filters.priority}
                                onChange={handleFilterChange}
                                label="Priority"
                            >
                                <MenuItem value="">All</MenuItem>
                                <MenuItem value="low">Low</MenuItem>
                                <MenuItem value="medium">Medium</MenuItem>
                                <MenuItem value="high">High</MenuItem>
                                <MenuItem value="critical">Critical</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Source</InputLabel>
                            <Select
                                name="source"
                                value={filters.source}
                                onChange={handleFilterChange}
                                label="Source"
                            >
                                <MenuItem value="">All</MenuItem>
                                <MenuItem value="frontend">Frontend</MenuItem>
                                <MenuItem value="backend">Backend</MenuItem>
                                <MenuItem value="api">API</MenuItem>
                                <MenuItem value="system">System</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <StyledTableCell>ID</StyledTableCell>
                                <StyledTableCell>Timestamp</StyledTableCell>
                                <StyledTableCell>Level</StyledTableCell>
                                <StyledTableCell>Message</StyledTableCell>
                                <StyledTableCell>Status</StyledTableCell>
                                <StyledTableCell>Priority</StyledTableCell>
                                <StyledTableCell>Source</StyledTableCell>
                                <StyledTableCell>Actions</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : !Array.isArray(logs) || logs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        No logs found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                logs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell>{log.id}</TableCell>
                                        <TableCell>
                                            {formatTimestamp(log.timestamp)}
                                        </TableCell>
                                        <TableCell>{log.level || 'INFO'}</TableCell>
                                        <TableCell>{log.message}</TableCell>
                                        <TableCell>
                                            <StatusChip
                                                label={log.status || 'pending'}
                                                status={log.status || 'pending'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <PriorityChip
                                                label={log.priority || 'medium'}
                                                priority={log.priority || 'medium'}
                                            />
                                        </TableCell>
                                        <TableCell>{log.source || 'backend'}</TableCell>
                                        <TableCell>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                onClick={() => handleOpenDialog(log)}
                                            >
                                                Manage
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={-1}
                    page={page}
                    onPageChange={handleChangePage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </StyledPaper>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>Manage Log</DialogTitle>
                <DialogContent>
                    {selectedLog && (
                        <Box sx={{ mt: 2 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <Typography variant="h6">Log Details</Typography>
                                    <Typography>ID: {selectedLog.id}</Typography>
                                    <Typography>Timestamp: {formatTimestamp(selectedLog.timestamp)}</Typography>
                                    <Typography>Level: {selectedLog.level}</Typography>
                                    <Typography>Message: {selectedLog.message}</Typography>
                                </Grid>
                                <Grid item xs={12}>
                                    <FormControl fullWidth sx={{ mt: 2 }}>
                                        <InputLabel>Status</InputLabel>
                                        <Select
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value)}
                                            label="Status"
                                        >
                                            <MenuItem value="pending">Pending</MenuItem>
                                            <MenuItem value="in_progress">In Progress</MenuItem>
                                            <MenuItem value="completed">Completed</MenuItem>
                                            <MenuItem value="failed">Failed</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={4}
                                        label="Resolution Notes"
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        sx={{ mt: 2 }}
                                    />
                                </Grid>
                                {selectedLog.extra_data && (
                                    <Grid item xs={12}>
                                        <Typography variant="h6" sx={{ mt: 2 }}>Extra Data</Typography>
                                        <pre style={{ whiteSpace: 'pre-wrap' }}>
                                            {JSON.stringify(selectedLog.extra_data, null, 2)}
                                        </pre>
                                    </Grid>
                                )}
                            </Grid>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleUpdateLog} variant="contained" color="primary">
                        Update
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default LogManagement;
