// src/components/ui/AnimatedStatCard.jsx
import { Box, Typography, Card, CardContent } from '@mui/material';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import CountUp from 'react-countup';

export const AnimatedStatCard = ({ label, value, icon: Icon, color, delay = 0 }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  
  // Extract numeric value for counting
  const isCurrency = typeof value === 'string' && value.startsWith('₹');
  const numericValue = isCurrency ? parseFloat(value.replace(/[^0-9.-]+/g, '')) : value;
  const prefix = isCurrency ? '₹' : '';
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <Card sx={{ position: 'relative', overflow: 'hidden' }}>
        {/* Animated gradient border */}
        <Box sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${color || '#C9A84C'}, ${color ? 'transparent' : 'rgba(201,168,76,0.3)'})`,
        }} />
        
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, color: 'text.secondary' }}>
              {label}
            </Typography>
            {Icon && <Icon sx={{ fontSize: 28, color: color || '#C9A84C', opacity: 0.7 }} />}
          </Box>
          
          <Typography variant="h4" fontWeight={700} sx={{ fontFamily: '"Playfair Display", serif' }}>
            {prefix}
            {isInView && typeof numericValue === 'number' ? (
              <CountUp start={0} end={numericValue} duration={1.5} separator="," decimals={isCurrency ? 2 : 0} />
            ) : (
              numericValue
            )}
          </Typography>
          
          {isCurrency && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              Total balance across all accounts
            </Typography>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};