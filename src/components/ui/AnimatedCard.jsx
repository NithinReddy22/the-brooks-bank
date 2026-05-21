// src/components/ui/AnimatedCard.jsx
import { Card, CardContent, CardHeader } from '@mui/material';
import { motion } from 'framer-motion';

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" }
  },
  hover: {
    y: -5,
    transition: { duration: 0.2 }
  }
};

export const AnimatedCard = ({ children, title, action, sx = {}, delay = 0, noPadding, hoverable = true }) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      whileHover={hoverable ? "hover" : undefined}
      variants={cardVariants}
      transition={{ delay }}
    >
      <Card sx={{ ...sx, overflow: 'hidden' }}>
        {(title || action) && (
          <CardHeader title={title} action={action} />
        )}
        <CardContent sx={noPadding ? { p: 0, '&:last-child': { pb: 0 } } : {}}>
          {children}
        </CardContent>
      </Card>
    </motion.div>
  );
};