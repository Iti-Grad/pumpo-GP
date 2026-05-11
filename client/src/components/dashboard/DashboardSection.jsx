import React from 'react';
import { Box, Typography, Button, Paper, useTheme } from '@mui/material';

const DashboardSection = ({ title, actionLabel, onActionClick, children, sx }) => {
  const theme = useTheme();

  return (
    <Box sx={{ mb: 4, ...sx }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: -0.5, color: 'text.primary' }}>
          {title}
        </Typography>
        {actionLabel && (
          <Button 
            size="small" 
            onClick={onActionClick}
            sx={{ 
              color: 'primary.main', 
              fontWeight: 800, 
              fontSize: '0.7rem',
              letterSpacing: 1,
              '&:hover': { bgcolor: 'primary.main', color: 'primary.contrastText' }
            }}
          >
            {actionLabel.toUpperCase()}
          </Button>
        )}
      </Box>
      <Paper 
        sx={{ 
          borderRadius: 4, 
          overflow: 'hidden',
          boxShadow: theme.palette.mode === 'light' ? '0 10px 40px rgba(0,0,0,0.03)' : 'none',
          border: theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.05)' : 'none',
          bgcolor: 'background.paper'
        }}
      >
        {children}
      </Paper>
    </Box>
  );
};

export default DashboardSection;
