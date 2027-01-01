import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';
import SubscriptionBanner from '../../components/customer-dashboard/SubscriptionBanner';
import { useSubscriptionRefresh } from '../../hooks/useSubscription';

const CustomerDashboard = () => {
  useSubscriptionRefresh();

  return (
    <MainLayout role="customer">
      <Box className="customer-dashboard-shell">
        <SubscriptionBanner />
        <Outlet />
      </Box>
    </MainLayout>
  );
};

export default CustomerDashboard;