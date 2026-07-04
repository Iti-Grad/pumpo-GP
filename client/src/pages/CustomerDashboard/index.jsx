import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';

const CustomerDashboard = () => {
  return (
    <MainLayout role="customer">
      <Box className="customer-dashboard-shell">
        <Outlet />
      </Box>
    </MainLayout>
  );
};

export default CustomerDashboard;