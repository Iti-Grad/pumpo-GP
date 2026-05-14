import React from 'react';
import { Box, Typography, Grid, Card, CardContent, useTheme } from '@mui/material';
import { Add as AddIcon, Notifications as NotificationsIcon, Bolt as BoltIcon, CalendarToday, Assessment } from '@mui/icons-material';
import StatCard from '../../components/dashboard/StatCard';
import ActivityList from '../../components/dashboard/ActivityList';
import QuickActions from '../../components/dashboard/QuickActions';
import DashboardSection from '../../components/dashboard/DashboardSection';
import { useLanguage } from '../../context/LanguageContext';

import { useNavigate } from 'react-router-dom';

const Overview = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();

  const stats = [
    { title: t('coach.overview.active_clients'), value: '48', trend: '+12%', progress: 45 },
    { title: t('coach.overview.pending_checkins'), value: '14', trend: t('buttons.priority'), color: theme.palette.error.main, progress: 75 },
    { title: t('navbar.tooltips.notifications') || 'Notifications', value: '07', trend: t('common.recent') },
  ];

  const activities = [
    { name: 'Jordan Hayes', action: 'completed Leg Power B session', time: '25 minutes ago', detail: '115% intensity target met', color: 'success.main' },
    { name: 'Sarah Miller', action: 'missed Morning Macro Check-in', time: '2 hours ago', detail: 'Streak broken (12 days)', color: 'error.main' },
    { name: 'Marcus Chen', action: 'sent a message about Supplement Protocol', time: '4 hours ago', detail: 'Need clarification on magnesium dose...', color: 'primary.main' }
  ];

  const actions = [
    { label: t('coach.overview.onboard_client'), icon: <AddIcon />, variant: 'contained', onClick: () => navigate('/coach/dashboard/clients/add') },
    { label: t('coach.overview.schedule_workout'), icon: <CalendarToday /> },
    { label: t('coach.overview.generate_report'), icon: <Assessment /> }
  ];

  return (
    <Box>

      {/* Top Stats */}
      <Box sx={{
        display: 'grid',
        gap: 4,
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)'
        }
      }}>
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </Box>

      <Box sx={{
        my: 8,
        display: 'flex',
        gap: { xs: 4, md: 10 },
      }}>
        {/* Recent Activity */}
        <Box sx={{ width: { xs: '100%', md: '50%' } }}>
          <DashboardSection title={t('coach.overview.activity_feed')} actionLabel={t('buttons.view_all')}>
            <ActivityList activities={activities} />
          </DashboardSection>
        </Box>

        {/* Quick Actions & Focus */}
        <Box sx={{ width: { xs: '100%', md: '50%' } }}>
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, letterSpacing: isRTL ? 0 : -0.5, textAlign: isRTL ? 'right' : 'left' }}>
              {t('coach.overview.quick_actions')}
            </Typography>
            <QuickActions actions={actions} />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, mb: 1, display: 'block', letterSpacing: 1, textAlign: isRTL ? 'right' : 'left' }}>
            {t('coach.clients.insight').toUpperCase()}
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
                  {t('coach.overview.priority_target')}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.8, lineHeight: 1.6 }}>
                {isRTL ? "راجع مخرجات القوة القصوى لماركوس تشين من الجلسة الصباحية. إنه يظهر زيادة بنسبة 15% في سرعة القرفصاء." : "Review Marcus Chen's peak power output from the morning session. He's showing 15% increase in squat velocity."}

              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default Overview;
