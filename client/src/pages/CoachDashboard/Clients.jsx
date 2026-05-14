import React from 'react';
import {
  Box,
  Typography,
  Button,
  Tabs,
  Tab,
  useTheme,
  Avatar,
  Card,
  CardContent,
  IconButton,
  Chip,
  LinearProgress,
  Divider,
  Paper,
  TextField
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  FilterList as FilterIcon,
  FileDownload as ExportIcon,
  MoreVert as MoreIcon,
  TrendingUp,
  Bolt,
  CalendarMonth,
  ChevronRight,
  History as HistoryIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardSection from '../../components/dashboard/DashboardSection.jsx';
import ClientTable from '../../components/dashboard/ClientTable.jsx';

const Clients = () => {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState(0);
  const theme = useTheme();

  const clientsData = [
    { name: 'Jordan Davies', email: 'jordan.d@athlete.com', status: 'ACTIVE', last: '2 hours ago', plan: 'ELITE PERFORMANCE' },
    { name: 'Sarah Miller', email: 's.miller@fitness.net', status: 'ACTIVE', last: 'Yesterday', plan: 'STRENGTH ONLY' },
    { name: 'Thomas Burke', email: 't.burke@webmail.com', status: 'INACTIVE', last: '14 days ago', plan: 'MAINTENANCE' },
    { name: 'Laura White', email: 'laura.w@pro.fitness', status: 'ACTIVE', last: '3 hours ago', plan: 'FAT LOSS PRO' }
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -1 }}>
          Coach Intelligence
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'background.paper', borderRadius: 3, px: 2, py: 0.5, border: `1px solid ${theme.palette.divider}` }}>
                <SearchIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
                <TextField 
                    variant="standard" 
                    placeholder="Global search..." 
                    InputProps={{ disableUnderline: true, sx: { fontSize: 14 } }}
                />
            </Box>
            <IconButton size="small"><NotificationsIcon sx={{ fontSize: 20 }} /></IconButton>
            <IconButton size="small"><HistoryIcon sx={{ fontSize: 20 }} /></IconButton>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 12 }}>M</Avatar>
        </Box>
      </Box>

      {/* Main Grid Content */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', lg: '1fr 380px' }, 
        gap: 4 
      }}>
        {/* Left Column: Athlete Directory */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
                <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>Athlete Management</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>Monitor 128 active athletes and track their biometric progression.</Typography>
            </Box>
            <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/coach/dashboard/clients/add')}
                sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    fontWeight: 900,
                    borderRadius: 3,
                    px: 3,
                    py: 1,
                    boxShadow: `0 8px 20px ${theme.palette.primary.main}40`,
                    '&:hover': { bgcolor: 'primary.dark' }
                }}
            >
                ADD CLIENT
            </Button>
          </Box>

          <DashboardSection title="Athlete Directory">
            <Box sx={{ 
                p: 2, 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                bgcolor: 'background.default', 
                borderBottom: `1px solid ${theme.palette.divider}` 
            }}>
              <Tabs 
                value={tab} 
                onChange={(e, v) => setTab(v)} 
                sx={{
                    '& .MuiTab-root': { fontWeight: 800, fontSize: '0.7rem', minWidth: 100 },
                    '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' }
                }}
              >
                <Tab label="ALL CLIENTS" />
                <Tab label="ACTIVE" />
                <Tab label="ARCHIVED" />
              </Tabs>
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <IconButton size="small" sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}><FilterIcon fontSize="small" /></IconButton>
                <IconButton size="small" sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}><ExportIcon fontSize="small" /></IconButton>
              </Box>
            </Box>
            <ClientTable clients={clientsData} />
          </DashboardSection>
        </Box>

        {/* Right Column: Quick Insights */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Athlete Focus Card */}
          <Card sx={{ borderRadius: 5, border: `1px solid ${theme.palette.divider}`, boxShadow: 'none' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: 1 }}>ATHLETE FOCUS</Typography>
                <IconButton size="small"><MoreIcon /></IconButton>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: 24, fontWeight: 900 }}>JD</Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.2 }}>Jordan Davies</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>Elite Performance • Phase 3</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 4 }}>
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 1 }}>AVG RPE</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900 }}>8.4</Typography>
                </Box>
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 1 }}>SESSIONS</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900 }}>12/15</Typography>
                </Box>
              </Box>

              <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>COMPLETION RATE</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Box sx={{ flex: 1 }}>
                    <LinearProgress variant="determinate" value={82} sx={{ height: 8, borderRadius: 4, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' } }} />
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>82%</Typography>
              </Box>

              <Button fullWidth variant="outlined" endIcon={<ChevronRight />} sx={{ borderRadius: 3, fontWeight: 800, py: 1.5, borderColor: 'primary.main', color: 'primary.main' }}>
                VIEW FULL PROFILE
              </Button>
            </CardContent>
          </Card>

          {/* Quick Stats Card */}
          <Card sx={{ 
            borderRadius: 5, 
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#0f172a', 
            color: 'white',
            border: 'none',
            boxShadow: 'none'
          }}>
            <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                    <Box sx={{ p: 0.8, bgcolor: 'primary.main', borderRadius: 1.5 }}>
                        <Bolt sx={{ color: 'primary.contrastText', fontSize: 18 }} />
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: 0.5 }}>COACH INSIGHT</Typography>
                </Box>
                <Typography variant="body2" sx={{ opacity: 0.8, lineHeight: 1.8, mb: 3 }}>
                    Thomas Burke has missed 3 consecutive check-ins. His current protocol may need adjustment.
                </Typography>
                <Button sx={{ color: 'primary.main', fontWeight: 900, p: 0 }}>FLAG ATHLETE</Button>
            </CardContent>
          </Card>

          {/* Activity Log */}
          <Box sx={{ px: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 3, letterSpacing: 1 }}>RECENT LOGS</Typography>
            {[
                { name: 'Sarah Miller', action: 'Logged Power A', time: '12m ago', color: 'success.main' },
                { name: 'Marcus Thorne', action: 'Updated Weight', time: '1h ago', color: 'primary.main' },
                { name: 'Jordan Davies', action: 'Started Session', time: '2h ago', color: 'info.main' }
            ].map((log, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: log.color }} />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>{log.name}</Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>{log.action}</Typography>
                    </Box>
                    <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.5 }}>{log.time}</Typography>
                </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Clients;
