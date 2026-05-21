// src/pages/Dashboard.jsx - Premium Version

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Grid, Box, Typography, Button, Alert, Avatar,
  List, ListItem, ListItemText, Divider, alpha,
  IconButton, Tooltip, LinearProgress, Card,
  CardContent, Chip,
} from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import HistoryIcon from '@mui/icons-material/History';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import AddIcon from '@mui/icons-material/Add';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import PaidIcon from '@mui/icons-material/Paid';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SavingsIcon from '@mui/icons-material/Savings';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import DiamondIcon from '@mui/icons-material/Diamond';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useAuth } from '../context/AuthContext';
import { getAllAccounts, getMyAccounts } from '../services/accountService';
import { getAllTransactions, getTransactionsByAccount } from '../services/transactionService';
import { paiseToRupees, formatDate } from '../utils/formatters';
import { BANK_NAME, BANK_ID } from '../config/constants';
import { LoadingSpinner, StatusChip } from '../components/ui';

const GOLD = '#C9A84C';
const NAVY_800 = '#0A1628';
const NAVY_700 = '#0F1F3D';

const KYC_ALERTS = {
  not_submitted: { severity: 'info', title: 'Complete your KYC', body: 'Submit your identity documents to activate your account.', cta: 'Submit KYC', to: '/kyc' },
  pending: { severity: 'warning', title: 'KYC under review', body: 'Your documents are being reviewed. We will notify you within 1–2 business days.', cta: 'View status', to: '/kyc' },
  hold: { severity: 'warning', title: 'KYC on hold', body: 'Additional information required. Please check your KYC page.', cta: 'View status', to: '/kyc' },
  rejected: { severity: 'error', title: 'KYC rejected', body: 'Your KYC was rejected. Please resubmit with correct documents.', cta: 'Resubmit', to: '/kyc' },
};

// Feature cards data
const features = [
  { icon: SecurityIcon, title: '100% Secure', description: 'Bank-grade encryption for all transactions', color: '#4CAF50' },
  { icon: SpeedIcon, title: 'Instant Transfers', description: 'Send money instantly to any bank', color: '#29B6F6' },
  { icon: SupportAgentIcon, title: '24/7 Support', description: 'Round-the-clock customer assistance', color: '#FF9800' },
  { icon: PaidIcon, title: 'Zero Charges', description: 'No hidden fees for transactions', color: '#C9A84C' },
];

// Benefits data
const benefits = [
  { title: 'Premium Banking', description: 'Exclusive benefits for our valued customers', icon: DiamondIcon },
  { title: 'High Interest', description: 'Up to 7% interest on savings account', icon: TrendingUpIcon },
  { title: 'Easy Loans', description: 'Quick approval with minimal documentation', icon: SavingsIcon },
  { title: 'Rewards Program', description: 'Earn points on every transaction', icon: WorkspacePremiumIcon },
];

export const Dashboard = () => {
  const { isCustomer, isStaff, customerData, displayName, kycStatus, staffData } = useAuth();
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (isCustomer && kycStatus === 'approved') {
          const accs = await getMyAccounts(customerData.uid);
          setAccounts(accs);
          if (accs.length > 0) {
            const map = new Map();
            (await Promise.all(accs.map(a => getTransactionsByAccount(a.id)))).flat()
              .forEach(t => map.set(t.id, t));
            setTransactions(
              [...map.values()]
                .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
                .slice(0, 8)
            );
          }
        } else if (isStaff) {
          const [accs, txns] = await Promise.all([getAllAccounts(), getAllTransactions()]);
          setAccounts(accs);
          setTransactions(txns.slice(0, 8));
        }
      } finally { setLoading(false); }
    })();
  }, [isCustomer, isStaff, customerData, kycStatus]);

  if (loading) return <LoadingSpinner message="Loading your premium banking experience…" />;

  const totalBalance = accounts.reduce((s, a) => s + (a.balance ?? 0), 0);
  const activeAccounts = accounts.filter(a => a.status === 'active').length;
  const pendingTxns = transactions.filter(t => t.status === 'pending').length;
  const alert = isCustomer ? KYC_ALERTS[kycStatus] : null;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  
  const isAdmin = staffData?.role === 'admin';
  const isTeller = staffData?.role === 'teller';

  // For customer view
  const showCustomerView = isCustomer && kycStatus === 'approved';
  const showStaffView = isStaff;
  const showKYCAlert = isCustomer && kycStatus !== 'approved' && kycStatus !== 'not_submitted';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Hero Section with Gradient Background */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Box sx={{
          background: `linear-gradient(135deg, ${NAVY_700} 0%, ${NAVY_800} 50%, ${alpha(GOLD, 0.05)} 100%)`,
          borderRadius: 4,
          p: { xs: 3, md: 5 },
          position: 'relative',
          overflow: 'hidden',
          border: `1px solid ${alpha(GOLD, 0.15)}`,
        }}>
          {/* Decorative elements */}
          <Box sx={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(GOLD, 0.1)} 0%, transparent 70%)`,
          }} />
          <Box sx={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(GOLD, 0.08)} 0%, transparent 70%)`,
          }} />
          
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography 
              variant="h3" 
              sx={{ 
                fontFamily: '"Playfair Display", serif',
                background: `linear-gradient(135deg, ${GOLD} 0%, #F0EDE4 100%)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                mb: 1,
                fontSize: { xs: '1.8rem', md: '2.5rem' },
              }}
            >
              {greeting}, {displayName?.split(' ')[0] || 'Valued Customer'}
            </Typography>
            <Typography variant="body1" sx={{ color: alpha('#F0EDE4', 0.7), maxWidth: 500 }}>
              Welcome to {BANK_NAME} - Where tradition meets innovation. 
              Experience premium digital banking with a personal touch.
            </Typography>
            
            {/* Quick action buttons */}
            <Box sx={{ display: 'flex', gap: 2, mt: 3, flexWrap: 'wrap' }}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  variant="contained" 
                  startIcon={<SwapHorizIcon />} 
                  onClick={() => navigate('/send-money')}
                  sx={{
                    px: 4,
                    py: 1.5,
                    background: `linear-gradient(135deg, ${GOLD}, ${alpha(GOLD, 0.7)})`,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${alpha(GOLD, 0.9)}, ${GOLD})`,
                    },
                  }}
                >
                  Send Money
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  variant="outlined" 
                  startIcon={<HistoryIcon />} 
                  onClick={() => navigate('/transactions')}
                  sx={{
                    borderColor: alpha(GOLD, 0.5),
                    color: GOLD,
                    '&:hover': { borderColor: GOLD, bgcolor: alpha(GOLD, 0.05) },
                  }}
                >
                  Transaction History
                </Button>
              </motion.div>
              {isStaff && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    variant="outlined" 
                    startIcon={<AddIcon />} 
                    onClick={() => navigate('/accounts/new')}
                    sx={{
                      borderColor: alpha('#4CAF50', 0.5),
                      color: '#4CAF50',
                      '&:hover': { borderColor: '#4CAF50', bgcolor: alpha('#4CAF50', 0.05) },
                    }}
                  >
                    Open Account
                  </Button>
                </motion.div>
              )}
            </Box>
          </Box>
        </Box>
      </motion.div>

      {/* KYC Alert with animation */}
      {alert && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Alert
            severity={alert.severity}
            action={
              <Button size="small" color="inherit" onClick={() => navigate(alert.to)} variant="text">
                {alert.cta} →
              </Button>
            }
            sx={{ borderRadius: 2, borderLeft: `4px solid ${GOLD}` }}
          >
            <strong>{alert.title}</strong> — {alert.body}
          </Alert>
        </motion.div>
      )}

      {/* Stats Section - Only show when user has accounts or is staff */}
      {(showCustomerView || showStaffView) && (
        <>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card sx={{ position: 'relative', overflow: 'hidden' }}>
                  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, bgcolor: GOLD }} />
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: 'text.secondary' }}>
                        Total Balance
                      </Typography>
                      <AccountBalanceWalletIcon sx={{ fontSize: 32, color: GOLD, opacity: 0.7 }} />
                    </Box>
                    <Typography variant="h4" fontWeight={700} sx={{ fontFamily: '"Playfair Display", serif', color: GOLD }}>
                      {paiseToRupees(totalBalance)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      Across {activeAccounts} active {activeAccounts === 1 ? 'account' : 'accounts'}
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card sx={{ position: 'relative', overflow: 'hidden' }}>
                  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, bgcolor: '#4CAF50' }} />
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: 'text.secondary' }}>
                        Monthly Spend
                      </Typography>
                      <TrendingDownIcon sx={{ fontSize: 32, color: '#4CAF50', opacity: 0.7 }} />
                    </Box>
                    <Typography variant="h4" fontWeight={700} sx={{ fontFamily: '"Playfair Display", serif', color: '#4CAF50' }}>
                      ₹0
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      Track your spending habits
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card sx={{ position: 'relative', overflow: 'hidden' }}>
                  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, bgcolor: '#29B6F6' }} />
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: 'text.secondary' }}>
                        Transactions
                      </Typography>
                      <HistoryIcon sx={{ fontSize: 32, color: '#29B6F6', opacity: 0.7 }} />
                    </Box>
                    <Typography variant="h4" fontWeight={700} sx={{ fontFamily: '"Playfair Display", serif', color: '#29B6F6' }}>
                      {transactions.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      This month
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card sx={{ position: 'relative', overflow: 'hidden' }}>
                  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, bgcolor: pendingTxns > 0 ? '#FF9800' : GOLD }} />
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: 'text.secondary' }}>
                        Pending
                      </Typography>
                      <EmojiEventsIcon sx={{ fontSize: 32, color: pendingTxns > 0 ? '#FF9800' : GOLD, opacity: 0.7 }} />
                    </Box>
                    <Typography variant="h4" fontWeight={700} sx={{ fontFamily: '"Playfair Display", serif', color: pendingTxns > 0 ? '#FF9800' : GOLD }}>
                      {pendingTxns}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      {pendingTxns > 0 ? 'Awaiting confirmation' : 'All clear!'}
                    </Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>

          {/* Main Content Grid */}
          <Grid container spacing={3}>
            {/* Recent Transactions */}
            <Grid item xs={12} md={7}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" sx={{ fontFamily: '"Playfair Display", serif', color: GOLD }}>
                        Recent Transactions
                      </Typography>
                      <Button size="small" onClick={() => navigate('/transactions')} sx={{ color: GOLD }}>
                        View All →
                      </Button>
                    </Box>
                    
                    {transactions.length === 0 ? (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <AccountBalanceIcon sx={{ fontSize: 48, color: alpha(GOLD, 0.3), mb: 2 }} />
                        <Typography variant="body2" color="text.secondary">
                          No transactions yet. Start by sending money!
                        </Typography>
                      </Box>
                    ) : (
                      <List dense disablePadding>
                        {transactions.slice(0, 5).map((txn, idx) => {
                          const isCredit = txn.direction === 'credit';
                          return (
                            <motion.div
                              key={txn.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.05 * idx }}
                            >
                              <Box sx={{ py: 1.5, borderBottom: `1px solid ${alpha(GOLD, 0.1)}` }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box sx={{
                                      width: 40, height: 40,
                                      borderRadius: 2,
                                      bgcolor: isCredit ? alpha('#4CAF50', 0.1) : alpha('#EF5350', 0.1),
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                      {isCredit 
                                        ? <ArrowDownwardIcon sx={{ color: '#4CAF50', fontSize: 20 }} />
                                        : <ArrowUpwardIcon sx={{ color: '#EF5350', fontSize: 20 }} />}
                                    </Box>
                                    <Box>
                                      <Typography variant="body2" fontWeight={500}>
                                        {txn.type === 'intrabank_transfer' ? 'Internal Transfer' : `${txn.mode?.toUpperCase()} Transfer`}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        {formatDate(txn.createdAt)}
                                      </Typography>
                                    </Box>
                                  </Box>
                                  <Box sx={{ textAlign: 'right' }}>
                                    <Typography variant="body2" fontWeight={700} sx={{ color: isCredit ? '#4CAF50' : '#EF5350' }}>
                                      {isCredit ? '+' : '−'}{paiseToRupees(txn.amount)}
                                    </Typography>
                                    <StatusChip status={txn.status} />
                                  </Box>
                                </Box>
                              </Box>
                            </motion.div>
                          );
                        })}
                      </List>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>

            {/* Features & Benefits */}
            <Grid item xs={12} md={5}>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ fontFamily: '"Playfair Display", serif', color: GOLD, mb: 2 }}>
                      Why Choose Us?
                    </Typography>
                    <Grid container spacing={2}>
                      {features.map((feature, idx) => (
                        <Grid item xs={6} key={idx}>
                          <Box sx={{ textAlign: 'center', p: 1 }}>
                            <feature.icon sx={{ fontSize: 32, color: feature.color, mb: 1 }} />
                            <Typography variant="body2" fontWeight={600}>{feature.title}</Typography>
                            <Typography variant="caption" color="text.secondary">{feature.description}</Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ fontFamily: '"Playfair Display", serif', color: GOLD, mb: 2 }}>
                      Exclusive Benefits
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {benefits.map((benefit, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <benefit.icon sx={{ fontSize: 28, color: GOLD }} />
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{benefit.title}</Typography>
                            <Typography variant="caption" color="text.secondary">{benefit.description}</Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          </Grid>
        </>
      )}

      {/* Empty State for New Customers */}
      {isCustomer && !showCustomerView && !showKYCAlert && kycStatus === 'not_submitted' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card sx={{ textAlign: 'center', py: 6, px: 4 }}>
            <SavingsIcon sx={{ fontSize: 64, color: GOLD, mb: 2 }} />
            <Typography variant="h5" sx={{ fontFamily: '"Playfair Display", serif', color: GOLD, mb: 2 }}>
              Welcome to The Brooks Bank!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 500, mx: 'auto' }}>
              Complete your KYC verification to unlock premium banking features,
              including instant transfers, high-interest savings, and exclusive rewards.
            </Typography>
            <Button 
              variant="contained" 
              onClick={() => navigate('/kyc')}
              sx={{
                background: `linear-gradient(135deg, ${GOLD}, ${alpha(GOLD, 0.7)})`,
                '&:hover': { background: `linear-gradient(135deg, ${alpha(GOLD, 0.9)}, ${GOLD})` },
              }}
            >
              Complete KYC Now
            </Button>
          </Card>
        </motion.div>
      )}
    </Box>
  );
};