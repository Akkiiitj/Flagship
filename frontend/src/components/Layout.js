import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  AppBar, Box, CssBaseline, Drawer, IconButton, List, ListItem,
  ListItemIcon, ListItemText, Toolbar, Typography, Avatar, Menu,
  MenuItem, Divider
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  PersonAdd as PersonAddIcon,
  CalendarToday as CalendarIcon,
  People as PeopleIcon,
  Folder as FolderIcon,
  Assignment as Prescription,
} from '@mui/icons-material';

const drawerWidth = 240;

// Full menuItems definition
const allMenuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['patient'] },
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/doctordashboard', roles: ['doctor'] },
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/frontdeskdashboard', roles: ['frontdesk'] },
  { text: 'My Appointments', icon: <CalendarIcon />, path: '/appointmentview', roles: ['patient','doctor'] },
  // { text: 'Prescriptions', icon: <Prescription />, path: '/prescriptiondashboard', roles: ['doctor'] },
  { text: 'Patient Registration', icon: <PersonAddIcon />, path: '/patient-registration', roles: ['patient', 'frontdesk'] },
  // { text: 'Appointments', icon: <CalendarIcon />, path: '/appointments', roles: ['frontdesk'] },
  { text: 'Doctors', icon: <PeopleIcon />, path: '/doctors', roles: ['frontdesk'] },
  // { text: 'Medical Records', icon: <FolderIcon />, path: '/medical-records', roles: ['doctor', 'frontdesk'] },
  { text: 'Appointment Management', icon: <FolderIcon />, path: '/appointmentmanagement', roles: ['frontdesk'] },
  { text: 'Log Management', icon: <FolderIcon />, path: '/logmanagement', roles: ['frontdesk'] },
  // { text: 'Prescriptions', icon: <Prescription />, path: '/patientprescription', roles: ['patient'] },
  // { text: 'AI Voice', icon: <Prescription />, path: '/voice', roles: ['patient','frontdesk','doctor'] },
  { text: 'Prescription Management', icon: <Prescription />, path: '/prescriptionmanagement', roles: ['doctor'] },
  { text: 'My Prescriptions', icon: <Prescription />, path: '/prescription/translate', roles: ['patient'] },
  { text: 'Patient Management', icon: <PersonAddIcon />, path: '/patientmanagement', roles: ['frontdesk'] }

];

function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [role, setRole] = useState('Patient'); // default or fetched from storage or API

  const navigate = useNavigate();

  useEffect(() => {
    // You can fetch the role from localStorage, an API call, or context
    const user = JSON.parse(sessionStorage.getItem('user'));
    const userRole = user?.role || '';
    setRole(userRole);
  }, []);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const handleAvatarClick = (event) => setAnchorEl(event.currentTarget);

  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    sessionStorage.clear();// if stored
    navigate('/');
  };

  const filteredMenuItems = allMenuItems.filter(item => item.roles.includes(role));

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar>
        <Box display="flex" alignItems="center" gap={1}>
          <Avatar alt="John Doe" src="" />
          <Typography variant="subtitle1">John Doe</Typography>
        </Box>
      </Toolbar>
      <Divider />
  
      {/* Main navigation items */}
      <Box sx={{ flexGrow: 1 }}>
        <List>
          {filteredMenuItems.map((item) => (
            <ListItem button key={item.text} onClick={() => navigate(item.path)}>
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItem>
          ))}
        </List>
      </Box>
  
      {/* Logout at bottom */}
      <Divider />
      <List>
        <ListItem button onClick={handleLogout} sx={{ color: 'red' }}>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Box>
  );
  

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box display="flex" alignItems="center">
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { sm: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div">
              AI-Based OPD Automation
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={handleAvatarClick}>
              <Avatar alt="John Doe" src="" />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem onClick={handleLogout}>Logout</MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        {/* Mobile Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>

        {/* Permanent Drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}

export default Layout;
