import React from 'react';
import { Box, Typography, Button, Tabs, Tab, useTheme } from '@mui/material';
import { Search as SearchIcon, Add as AddIcon, FilterList as FilterIcon, FileDownload as ExportIcon } from '@mui/icons-material';
import StatCard from '../../components/dashboard/StatCard.jsx';
import ClientTable from '../../components/dashboard/ClientTable.jsx';
import DashboardSection from '../../components/dashboard/DashboardSection.jsx';
import AddClientModal from '../../components/coach/AddClientModal.jsx';

import { useNavigate } from 'react-router-dom';

const Clients = () => {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState(0);
  const [modalOpen, setModalOpen] = React.useState(false);
  const theme = useTheme();

  const clientStats = [
    { title: 'Active Clients', value: '84', trend: '+12%' },
    { title: 'Inactive', value: '44', trend: '-2%', color: theme.palette.error.main },
    { title: 'Pending Check-ins', value: '18', trend: 'DUE 24H' },
    { title: 'Avg Performance', value: '92%', progress: 92 }
  ];

  const clientsData = [
    { name: 'Jordan Davies', email: 'jordan.d@athlete.com', status: 'ACTIVE', last: '2 hours ago', plan: 'ELITE PERFORMANCE' },
    { name: 'Sarah Miller', email: 's.miller@fitness.net', status: 'ACTIVE', last: 'Yesterday', plan: 'STRENGTH ONLY' },
    { name: 'Thomas Burke', email: 't.burke@webmail.com', status: 'INACTIVE', last: '14 days ago', plan: 'MAINTENANCE' },
    { name: 'Laura White', email: 'laura.w@pro.fitness', status: 'ACTIVE', last: '3 hours ago', plan: 'FAT LOSS PRO' }
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: -1 }}>Client Management</Typography>
          <Typography variant="body2" color="text.secondary">Manage 128 active athletes and track their performance progress.</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/coach/dashboard/clients/add')}
          sx={{
            bgcolor: 'primary.main',
            fontWeight: 800,
            borderRadius: 3,
            px: 3,
            py: 1.5,
            boxShadow: `0 8px 20px ${theme.palette.primary.main}40`,
            '&:hover': { bgcolor: 'primary.dark' }
          }}
        >
          ADD NEW CLIENT
        </Button>
      </Box>

      {/* Stats row */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 4, mb: 5 }}>
        {clientStats.map((stat, i) => (
          <Box key={i}>
            <StatCard {...stat} />
          </Box>
        ))}
      </Box>

      <DashboardSection title="Athlete Directory">
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: theme.palette.mode === 'light' ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)', borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{
            '& .MuiTab-root': { fontWeight: 800, fontSize: '0.7rem', minWidth: 100 },
            '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' }
          }}>
            <Tab label="ALL CLIENTS" />
            <Tab label="ACTIVE ONLY" />
            <Tab label="ARCHIVED" />
          </Tabs>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button size="small" variant="outlined" startIcon={<SearchIcon />} sx={{ borderRadius: 2, fontWeight: 700, borderColor: 'divider', color: 'text.secondary' }}>SEARCH</Button>
            <Button size="small" variant="outlined" startIcon={<FilterIcon />} sx={{ borderRadius: 2, fontWeight: 700, borderColor: 'divider', color: 'text.secondary' }}>FILTER</Button>
            <Button size="small" variant="outlined" startIcon={<ExportIcon />} sx={{ borderRadius: 2, fontWeight: 700, borderColor: 'divider', color: 'text.secondary' }}>EXPORT</Button>
          </Box>
        </Box>
        <ClientTable clients={clientsData} />
      </DashboardSection>

      <AddClientModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </Box>
  );
};

export default Clients;
