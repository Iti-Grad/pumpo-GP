import React from 'react';
import { List, ListItem, ListItemAvatar, ListItemText, Avatar, Typography, Divider, Box, IconButton, useTheme } from '@mui/material';
import { ChevronRight, ChevronLeft } from '@mui/icons-material';
import { useLanguage } from '../../../context/LanguageContext';

const ActivityList = ({ activities }) => {
  const theme = useTheme();
  const { isRTL } = useLanguage();

  return (
    <List disablePadding>
      {activities.map((item, index) => (
        <React.Fragment key={index}>
          <ListItem
            sx={{
              py: 2.5,
              px: 3,
              '&:hover': { bgcolor: 'action.hover' },
              transition: 'background-color 0.2s ease',
            }}
          >
            <ListItemAvatar>
              <Avatar
                src={item.avatar || undefined}
                sx={{ width: 44, height: 44, border: `2px solid ${theme.palette.primary.main}20`, bgcolor: `${item.color || theme.palette.primary.main}22`, color: item.color || theme.palette.primary.main, fontSize: '0.75rem', fontWeight: 800 }}
              >
                {!item.avatar && item.name
                  ? item.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                  : null}
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Typography
                  component="span"
                  variant="subtitle2"
                  sx={{ fontWeight: 600, textAlign: isRTL ? 'right' : 'left', display: 'block' }}
                >
                  <strong>{item.name}</strong> {item.action}
                </Typography>
              }
              secondary={
                <Box
                  component="span"
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}
                >
                  <Typography component="span" variant="caption" color="text.secondary">
                    {item.time}
                  </Typography>
                  <Box
                    component="span"
                    sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: 'text.disabled', display: 'inline-block' }}
                  />
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{ color: item.color || 'text.secondary', fontWeight: 600 }}
                  >
                    {item.detail}
                  </Typography>
                </Box>
              }
            />
            <IconButton size="small">
              {isRTL
                ? <ChevronLeft sx={{ color: 'text.disabled' }} />
                : <ChevronRight sx={{ color: 'text.disabled' }} />}
            </IconButton>
          </ListItem>
          {index < activities.length - 1 && <Divider sx={{ opacity: 0.05 }} />}
        </React.Fragment>
      ))}
    </List>
  );
};

export default ActivityList;