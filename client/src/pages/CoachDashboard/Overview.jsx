import React from 'react';
import { Box, Typography, Grid, Card, CardContent, useTheme } from '@mui/material';
import { Add as AddIcon, Notifications as NotificationsIcon, Bolt as BoltIcon, CalendarToday, Assessment } from '@mui/icons-material';
import StatCard from '../../components/dashboard/StatCard';
import ActivityList from '../../components/dashboard/ActivityList';
import QuickActions from '../../components/dashboard/QuickActions';
import DashboardSection from '../../components/dashboard/DashboardSection';

import { useNavigate } from 'react-router-dom';

const Overview = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const stats = [
    { title: 'Active Clients', value: '48', trend: '+12%', progress: 45 },
    { title: 'Pending Check-ins', value: '14', trend: 'Priority', color: theme.palette.error.main, progress: 75 },
    { title: 'New Notifications', value: '07', trend: 'Recent' },
  ];

  const activities = [
    { name: 'Jordan Hayes', action: 'completed Leg Power B session', time: '25 minutes ago', detail: '115% intensity target met', color: 'success.main' },
    { name: 'Sarah Miller', action: 'missed Morning Macro Check-in', time: '2 hours ago', detail: 'Streak broken (12 days)', color: 'error.main' },
    { name: 'Marcus Chen', action: 'sent a message about Supplement Protocol', time: '4 hours ago', detail: 'Need clarification on magnesium dose...', color: 'primary.main' }
  ];

  const actions = [
    { label: 'Onboard New Client', icon: <AddIcon />, variant: 'contained', onClick: () => navigate('/coach/dashboard/clients/add') },
    { label: 'Schedule Workout', icon: <CalendarToday /> },
    { label: 'Generate Report', icon: <Assessment /> }
  ];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -1, color: 'text.primary' }}>
          Coach Intelligence
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Real-time performance analytics and athlete management.
        </Typography>
      </Box>

      {/* Top Stats */}
      <Box sx={{
        display: 'grid',
        gap: 4, // This matches spacing={4}
        gridTemplateColumns: {
          xs: '1fr',           // 1 column on mobile
          sm: 'repeat(2, 1fr)', // 2 columns on tablets (optional, looks better)
          md: 'repeat(3, 1fr)'  // EXACTLY 3 columns on laptop/desktop
        }
      }}>        {stats.map((stat, index) => (

        <StatCard {...stat} />
      ))}
      </Box>

      <Box sx={{
        my: 8,
        display: 'flex',
        gap: 10, // This matches spacing={10}
      }}>
        {/* Recent Activity */}
        <Grid sx={{ width: '50%' }}>
          <DashboardSection title="Recent Activity" actionLabel="View All">
            <ActivityList activities={activities} />
          </DashboardSection>
        </Grid>

        {/* Quick Actions & Focus */}
        <Grid sx={{ width: '50%' }}>
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, letterSpacing: -0.5 }}>
              Quick Actions
            </Typography>
            <QuickActions actions={actions} />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, mb: 1, display: 'block', letterSpacing: 1 }}>
            COACH FOCUS
          </Typography>
          <Card sx={{
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#0f172a',
            color: 'white',
            borderRadius: 4,
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box sx={{ p: 0.8, bgcolor: 'primary.main', borderRadius: 1.5 }}>
                  <BoltIcon sx={{ color: 'primary.contrastText', fontSize: 18 }} />
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, letterSpacing: 0.5 }}>
                  Priority Target
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.8, lineHeight: 1.6 }}>
                Review Marcus Chen's peak power output from the morning session. He's showing 15% increase in squat velocity.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Box>
    </Box>
  );
};

export default Overview;


