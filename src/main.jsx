// src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { createBankTheme } from './theme';
import App from './App';
import './index.css';
import './styles/animations.css';

const BANK_COLOR = import.meta.env.VITE_BANK_COLOR || 'gold';
const theme = createBankTheme(BANK_COLOR);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AnimatePresence mode="wait">
          <AuthProvider>
            <NotificationProvider>
              <App />
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: { 
                    borderRadius: 12, 
                    fontSize: 14, 
                    maxWidth: 380, 
                    background: '#112240', 
                    color: '#F0EDE4',
                    border: '1px solid rgba(201,168,76,0.2)',
                  },
                }}
              />
            </NotificationProvider>
          </AuthProvider>
        </AnimatePresence>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);