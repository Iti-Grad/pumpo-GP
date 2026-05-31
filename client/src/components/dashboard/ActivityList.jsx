import React from 'react';
import { List, ListItem, ListItemAvatar, ListItemText, Avatar, Typography, Divider, Box, IconButton, useTheme } from '@mui/material';
import { ChevronRight, ChevronLeft } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';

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
                src={item.avatar || `https://i.pravatar.cc/150?u=${index}`}
                sx={{ width: 44, height: 44, border: `2px solid ${theme.palette.primary.main}20` }}
              />
            </ListItemAvatar>
            <ListItemText
              primary={
                <Typography
                  component="span"
                  variant="subtitle2"
                  sx={{ fontWeight: 600, textAlign: isRTL ? 'right' : 'left', display: 'block' }}
                >
                  <strong>{item.userName}</strong>
                </Typography>

              }
              secondary={
                <Box
                  component="span"
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}
                >
                  <Typography component="span" variant="caption" color="text.secondary">
                    {new Date(item.timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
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
                    {item.content}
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