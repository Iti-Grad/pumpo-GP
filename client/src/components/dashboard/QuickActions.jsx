import React from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';

const QuickActions = ({ actions }) => {
  const theme = useTheme();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {actions.map((action, index) => (
        <Button
          key={index}
          fullWidth
          variant={action.variant || 'outlined'}
          startIcon={action.icon}
          onClick={action.onClick}
          sx={{
            height: 50,
            borderRadius: 3,
            fontWeight: 800,
            letterSpacing: 1,
            fontSize: '0.75rem',
            justifyContent: 'flex-start',
            px: 3,
            gap: 2,
            ...(action.variant === 'contained' ? {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              boxShadow: `0 8px 20px ${theme.palette.primary.main}40`,
              '&:hover': { bgcolor: 'primary.dark', boxShadow: `0 10px 25px ${theme.palette.primary.main}60` }
            } : {
              borderColor: theme.palette.mode === 'light' ? '#eee' : 'rgba(255,255,255,0.1)',
              color: 'text.primary',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.main', color: 'primary.contrastText' }
            })
          }}
        >
          {action.label.toUpperCase()}
        </Button>
      ))}
    </Box>
  );
};

export default QuickActions;
