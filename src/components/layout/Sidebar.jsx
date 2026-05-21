// src/components/layout/Sidebar.jsx

import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Chip, alpha,
} from '@mui/material';
import DashboardIcon      from '@mui/icons-material/Dashboard';
import SwapHorizIcon      from '@mui/icons-material/SwapHoriz';
import HistoryIcon        from '@mui/icons-material/History';
import CreditCardIcon     from '@mui/icons-material/CreditCard';
import NotificationsIcon  from '@mui/icons-material/Notifications';
import VerifiedUserIcon   from '@mui/icons-material/VerifiedUser';
import PieChartIcon       from '@mui/icons-material/PieChart';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SettingsIcon       from '@mui/icons-material/Settings';
import LogoutIcon         from '@mui/icons-material/Logout';
import { useAuth }        from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { BANK_NAME }      from '../../config/constants';

const GOLD = '#C9A84C';
const NAVY_900 = '#050D1A';

const staffNav = [
  { to: '/dashboard',    label: 'Dashboard',     Icon: DashboardIcon     },
  { to: '/send-money',   label: 'Send Money',    Icon: SwapHorizIcon     },
  { to: '/transactions', label: 'Transactions',  Icon: HistoryIcon       },
  { to: '/accounts',     label: 'Accounts',      Icon: CreditCardIcon    },
  { to: '/notifications',label: 'Notifications', Icon: NotificationsIcon, badge: true },
];

const customerNav = [
  { to: '/dashboard',    label: 'Dashboard',     Icon: DashboardIcon     },
  { to: '/kyc',          label: 'KYC Status',    Icon: VerifiedUserIcon  },
  { to: '/portfolio',    label: 'Portfolio',     Icon: PieChartIcon      },
  { to: '/send-money',   label: 'Send Money',    Icon: SwapHorizIcon     },
  { to: '/loans',        label: 'Loans',         Icon: AccountBalanceIcon },
  { to: '/transactions', label: 'My Transfers',  Icon: HistoryIcon       },
  { to: '/notifications',label: 'Notifications', Icon: NotificationsIcon, badge: true },
];

export const Sidebar = ({ onClose }) => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { isManager, isStaff, isCustomer, logout, staffData, customerData } = useAuth();
  const { unreadCount } = useNotifications();

  const navItems = isCustomer ? customerNav : staffNav;
  const label    = staffData?.name ?? customerData?.fullName ?? 'User';
  const sublabel = isCustomer ? 'Customer' : (staffData?.role ?? 'Staff');

  const go = (to) => { navigate(to); onClose?.(); };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', background: `linear-gradient(180deg, ${NAVY_900} 0%, #0A1628 100%)` }}>
      {/* Brand header */}
      <Box sx={{
        px: 2.5,
        py: 2.5,
        borderBottom: `1px solid ${alpha(GOLD, 0.1)}`,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
      }}>
        <Box sx={{
          width: 40, height: 40,
          background: `linear-gradient(135deg, ${GOLD}, ${alpha(GOLD, 0.6)})`,
          borderRadius: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <AccountBalanceIcon sx={{ fontSize: 20, color: NAVY_900 }} />
        </Box>
        <Box>
          <Typography fontWeight={700} fontSize={15} fontFamily='"Playfair Display", serif' color={GOLD} lineHeight={1.2}>
            {BANK_NAME}
          </Typography>
          <Typography fontSize={10} sx={{ color: alpha('#8BA0BF', 0.5), textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Banking Portal
          </Typography>
        </Box>
      </Box>

      {/* User strip */}
      <Box sx={{
        px: 2.5, py: 2,
        borderBottom: `1px solid ${alpha(GOLD, 0.08)}`,
      }}>
        <Typography fontSize={14} fontWeight={600} color="#F0EDE4" noWrap>{label}</Typography>
        <Typography fontSize={11} sx={{ color: alpha('#8BA0BF', 0.55), textTransform: 'capitalize', mt: 0.5 }}>
          {sublabel}
        </Typography>
      </Box>

      {/* Nav section label */}
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1 }}>
        <Typography sx={{ fontSize: 10, fontWeight: 600, color: alpha(GOLD, 0.5), textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Navigation
        </Typography>
      </Box>

      {/* Nav items */}
      <List sx={{ flex: 1, px: 1.5, py: 0.5, overflowY: 'auto' }} disablePadding>
        {navItems.map(({ to, label: lbl, Icon, badge }) => {
          const active = location.pathname === to;
          return (
            <ListItemButton
              key={to}
              selected={active}
              onClick={() => go(to)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                '&.Mui-selected': {
                  backgroundColor: alpha(GOLD, 0.08),
                  borderLeft: `3px solid ${GOLD}`,
                },
              }}
            >
              <ListItemIcon>
                <Icon sx={{ fontSize: 20, color: active ? GOLD : alpha('#8BA0BF', 0.6) }} />
              </ListItemIcon>
              <ListItemText
                primary={lbl}
                primaryTypographyProps={{
                  fontSize: 13,
                  fontWeight: active ? 600 : 400,
                  color: active ? '#F0EDE4' : alpha('#8BA0BF', 0.8),
                }}
              />
              {badge && unreadCount > 0 && (
                <Chip
                  label={unreadCount > 9 ? '9+' : unreadCount}
                  size="small"
                  sx={{
                    height: 18, fontSize: 10, fontWeight: 700,
                    bgcolor: GOLD, color: NAVY_900,
                  }}
                />
              )}
            </ListItemButton>
          );
        })}

        {isStaff && isManager && (
          <>
            <Box sx={{ px: 2, pt: 2, pb: 1 }}>
              <Typography sx={{ fontSize: 10, fontWeight: 600, color: alpha(GOLD, 0.5), textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Management
              </Typography>
            </Box>
            <ListItemButton
              selected={location.pathname === '/admin'}
              onClick={() => go('/admin')}
              sx={{ borderRadius: 2 }}
            >
              <ListItemIcon>
                <SettingsIcon sx={{ fontSize: 20, color: location.pathname === '/admin' ? GOLD : alpha('#8BA0BF', 0.6) }} />
              </ListItemIcon>
              <ListItemText
                primary="Admin Panel"
                primaryTypographyProps={{
                  fontSize: 13,
                  fontWeight: location.pathname === '/admin' ? 600 : 400,
                  color: location.pathname === '/admin' ? '#F0EDE4' : alpha('#8BA0BF', 0.8),
                }}
              />
            </ListItemButton>
          </>
        )}
      </List>

      {/* Logout */}
      <Divider sx={{ borderColor: alpha(GOLD, 0.08), mx: 2 }} />
      <List disablePadding sx={{ p: 2 }}>
        <ListItemButton
          onClick={logout}
          sx={{
            borderRadius: 2,
            border: `1px solid ${alpha('#EF5350', 0.3)}`,
            '&:hover': { backgroundColor: alpha('#EF5350', 0.08), borderColor: '#EF5350' },
          }}
        >
          <ListItemIcon>
            <LogoutIcon sx={{ fontSize: 18, color: alpha('#EF9A9A', 0.8) }} />
          </ListItemIcon>
          <ListItemText
            primary="Sign out"
            primaryTypographyProps={{ fontSize: 13, color: alpha('#EF9A9A', 0.8) }}
          />
        </ListItemButton>
      </List>
    </Box>
  );
};