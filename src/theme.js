// src/theme.js — The Brooks Bank Navy & Gold Theme
import { createTheme, alpha } from '@mui/material/styles';

// Brand palette
export const GOLD = {
  50: '#FDF8ED',
  100: '#F7EABB',
  200: '#EFD88A',
  300: '#E5C359',
  400: '#D4B56A',
  500: '#C9A84C',
  600: '#B5922A',
  700: '#9A7B18',
  800: '#7D6210',
  900: '#5E4A0C',
};

export const NAVY = {
  50: '#E8EDF5',
  100: '#C2CFDF',
  200: '#98AFCA',
  300: '#6D8FB5',
  400: '#4A73A3',
  500: '#285891',
  600: '#1B3A6B',
  700: '#112240',
  800: '#0A1628',
  900: '#050D1A',
};

const createBankTheme = (bankColor = 'gold') => {
  const isGold = bankColor === 'gold';
  
  return createTheme({
    palette: {
      mode: 'dark',
      primary: {
        main: GOLD[500],
        light: GOLD[400],
        dark: GOLD[700],
        contrastText: NAVY[900],
      },
      secondary: {
        main: NAVY[600],
        light: NAVY[400],
        dark: NAVY[800],
      },
      background: {
        default: NAVY[800],
        paper: NAVY[700],
      },
      text: {
        primary: '#F0EDE4',
        secondary: '#8BA0BF',
        disabled: '#4A6080',
      },
      success: { main: '#4CAF50', light: '#81C784', dark: '#388E3C' },
      error: { main: '#EF5350', light: '#EF9A9A', dark: '#C62828' },
      warning: { main: '#FF9800', light: '#FFCC80', dark: '#E65100' },
      info: { main: '#29B6F6', light: '#81D4FA', dark: '#0277BD' },
      divider: alpha(GOLD[500], 0.12),
    },
    typography: {
      fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
      h1: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700 },
      h2: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700 },
      h3: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 600 },
      h4: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 600 },
      h5: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 500 },
      h6: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 500 },
      button: { textTransform: 'none', fontWeight: 500 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: NAVY[800], color: '#F0EDE4' },
          '::-webkit-scrollbar': { width: 6, height: 6 },
          '::-webkit-scrollbar-track': { background: NAVY[900] },
          '::-webkit-scrollbar-thumb': { background: alpha(GOLD[500], 0.3), borderRadius: 3 },
          '::-webkit-scrollbar-thumb:hover': { background: alpha(GOLD[500], 0.5) },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8, textTransform: 'none', fontWeight: 600, fontSize: 13 },
          containedPrimary: {
            background: `linear-gradient(135deg, ${GOLD[400]} 0%, ${GOLD[600]} 100%)`,
            color: NAVY[900],
            '&:hover': { background: `linear-gradient(135deg, ${GOLD[300]} 0%, ${GOLD[500]} 100%)` },
          },
          outlinedPrimary: {
            borderColor: alpha(GOLD[500], 0.5),
            color: GOLD[400],
            '&:hover': { borderColor: GOLD[500], background: alpha(GOLD[500], 0.06) },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            background: `linear-gradient(145deg, ${NAVY[700]} 0%, ${alpha(NAVY[600], 0.8)} 100%)`,
            border: `1px solid ${alpha(GOLD[500], 0.1)}`,
            borderRadius: 16,
          },
        },
      },
      MuiCardHeader: {
        styleOverrides: {
          root: { borderBottom: `1px solid ${alpha(GOLD[500], 0.1)}`, padding: '16px 20px' },
          title: { fontFamily: '"Playfair Display", serif', fontWeight: 600, color: GOLD[500] },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 600,
            color: GOLD[500],
            fontSize: 11,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            backgroundColor: NAVY[900],
            borderBottom: `1px solid ${alpha(GOLD[500], 0.2)}`,
          },
          body: { borderColor: alpha(GOLD[500], 0.07), color: '#F0EDE4' },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: { '&:hover': { backgroundColor: alpha(GOLD[500], 0.03) } },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { backgroundColor: NAVY[900], borderRight: `1px solid ${alpha(GOLD[500], 0.1)}` },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            margin: '4px 12px',
            width: 'auto',
            '&.Mui-selected': {
              backgroundColor: alpha(GOLD[500], 0.1),
              borderLeft: `3px solid ${GOLD[500]}`,
              '& .MuiListItemIcon-root': { color: GOLD[500] },
            },
          },
        },
      },
      MuiListItemIcon: {
        styleOverrides: { root: { color: alpha('#8BA0BF', 0.6), minWidth: 36 } },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined', size: 'small', fullWidth: true },
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              backgroundColor: alpha(NAVY[800], 0.6),
              '& fieldset': { borderColor: alpha(GOLD[500], 0.2) },
              '&:hover fieldset': { borderColor: alpha(GOLD[500], 0.4) },
              '&.Mui-focused fieldset': { borderColor: GOLD[500] },
            },
            '& .MuiInputLabel-root.Mui-focused': { color: GOLD[500] },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 6, fontWeight: 600, fontSize: 11 },
          colorSuccess: { backgroundColor: alpha('#4CAF50', 0.1), color: '#81C784' },
          colorError: { backgroundColor: alpha('#EF5350', 0.1), color: '#EF9A9A' },
          colorWarning: { backgroundColor: alpha('#FF9800', 0.1), color: '#FFCC80' },
          colorPrimary: { backgroundColor: alpha(GOLD[500], 0.1), color: GOLD[500] },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 8 },
          standardWarning: { backgroundColor: alpha('#FF9800', 0.08), border: `1px solid ${alpha('#FF9800', 0.25)}` },
          standardError: { backgroundColor: alpha('#EF5350', 0.08), border: `1px solid ${alpha('#EF5350', 0.25)}` },
          standardSuccess: { backgroundColor: alpha('#4CAF50', 0.08), border: `1px solid ${alpha('#4CAF50', 0.25)}` },
          standardInfo: { backgroundColor: alpha('#29B6F6', 0.08), border: `1px solid ${alpha('#29B6F6', 0.25)}` },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { backgroundColor: alpha(NAVY[900], 0.95), backdropFilter: 'blur(10px)', borderBottom: `1px solid ${alpha(GOLD[500], 0.1)}` },
        },
      },
    },
  });
};

export { createBankTheme };
export default createBankTheme('gold');