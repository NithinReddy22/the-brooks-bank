// src/components/layout/Layout.jsx

import { useState } from 'react';
import {
  Box, Drawer, AppBar, Toolbar, IconButton,
  Badge, InputBase, Typography,
} from '@mui/material';
import MenuIcon          from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SearchIcon        from '@mui/icons-material/Search';
import { useNavigate }   from 'react-router-dom';
import { Sidebar }       from './Sidebar';
import { BANK_NAME }     from '../../config/constants';
import { useNotifications } from '../../context/NotificationContext';

const DRAWER_WIDTH = 240;

export const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <Sidebar />
      </Drawer>

      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH },
        }}
      >
        <Sidebar onClose={() => setMobileOpen(false)} />
      </Drawer>

      {/* Main */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {/* Top bar */}
        <AppBar position="static" color="inherit" elevation={0}>
          <Toolbar sx={{ minHeight: '52px !important', px: { xs: 2, md: 3 }, gap: 2 }}>
            <IconButton
              edge="start"
              size="small"
              sx={{ display: { lg: 'none' }, color: 'text.secondary' }}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon fontSize="small" />
            </IconButton>

            {/* Bank name tag - visible on desktop */}
            <Typography
              variant="caption"
              fontWeight={600}
              sx={{
                display: { xs: 'none', md: 'block' },
                color: 'text.secondary',
                fontSize: 12,
                letterSpacing: '0.02em',
                textTransform: 'uppercase',
              }}
            >
              {BANK_NAME}
            </Typography>

            <Box sx={{ flex: 1 }} />

            {/* Search */}
            <Box sx={{
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
              gap: 0.75,
              bgcolor: 'grey.100',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              px: 1.25,
              py: 0.5,
              minWidth: 180,
            }}>
              <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
              <InputBase
                placeholder="Search…"
                sx={{
                  fontSize: 13,
                  color: 'text.primary',
                  '& input::placeholder': { color: 'text.disabled', opacity: 1 },
                }}
              />
            </Box>

            {/* Notifications */}
            <IconButton
              size="small"
              onClick={() => navigate('/notifications')}
              sx={{ color: 'text.secondary' }}
            >
              <Badge badgeContent={unreadCount} color="error" max={9}>
                <NotificationsIcon fontSize="small" />
              </Badge>
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Content */}
        <Box
          component="main"
          sx={{ flex: 1, overflowY: 'auto', bgcolor: 'background.default', p: { xs: 2, md: 3 } }}
        >
          <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
