// src/pages/auth/Login.jsx

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button,
  Typography, Divider, alpha,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { loginSchema } from '../../utils/validators';
import { BANK_NAME, BANK_ID, BANK_IFSC } from '../../config/constants';

const GOLD = '#C9A84C';
const NAVY_800 = '#0A1628';
const NAVY_700 = '#0F1F3D';

export const Login = () => {
  const { signIn } = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();
  const from       = location.state?.from?.pathname ?? '/dashboard';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async ({ email, password }) => {
    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message ?? 'Login failed.');
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, #050D1A 0%, ${NAVY_800} 50%, ${NAVY_700} 100%)`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2,
    }}>
      {/* Brand strip */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Box sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1.5,
          mb: 1,
        }}>
          <Box sx={{
            width: 48, height: 48,
            background: `linear-gradient(135deg, ${GOLD}, ${alpha(GOLD, 0.6)})`,
            borderRadius: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 4px 16px ${alpha(GOLD, 0.3)}`,
          }}>
            <AccountBalanceIcon sx={{ fontSize: 24, color: NAVY_800 }} />
          </Box>
          <Typography variant="h5" fontWeight={700} fontFamily='"Playfair Display", serif' color={GOLD}>
            {BANK_NAME}
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: alpha('#8BA0BF', 0.7), display: 'block' }}>
          {BANK_ID.toUpperCase()} &nbsp;&middot;&nbsp; IFSC: {BANK_IFSC}
        </Typography>
      </Box>

      {/* Login card */}
      <Card sx={{
        width: '100%', maxWidth: 420,
        background: alpha(NAVY_700, 0.8),
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(GOLD, 0.15)}`,
      }}>
        <Box sx={{ px: 3, pt: 3, pb: 0, borderBottom: `1px solid ${alpha(GOLD, 0.1)}` }}>
          <Typography variant="h6" fontWeight={600} fontFamily='"Playfair Display", serif' color={GOLD} pb={1.5}>
            Sign In to NetBanking
          </Typography>
        </Box>
        <CardContent sx={{ px: 3, pt: 3, pb: '24px !important' }}>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Customer ID / Email"
              type="email"
              autoComplete="email"
              autoFocus
              {...register('email')}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
            <TextField
              label="Password / IPIN"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              error={!!errors.password}
              helperText={errors.password?.message}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting}
              sx={{ mt: 1, py: 1.5 }}
            >
              {isSubmitting ? 'Signing in…' : 'Login'}
            </Button>
          </Box>

          <Divider sx={{ my: 3, borderColor: alpha(GOLD, 0.1) }} />

          <Typography variant="body2" textAlign="center" sx={{ color: alpha('#8BA0BF', 0.7) }}>
            New customer?{' '}
            <Link to="/register" style={{ color: GOLD, fontWeight: 600, textDecoration: 'none' }}>
              Register now
            </Link>
          </Typography>
        </CardContent>
      </Card>

      <Typography variant="caption" sx={{ color: alpha('#8BA0BF', 0.4), mt: 4, textAlign: 'center', display: 'block' }}>
        &copy; {new Date().getFullYear()} {BANK_NAME}. All rights reserved.
      </Typography>
    </Box>
  );
};