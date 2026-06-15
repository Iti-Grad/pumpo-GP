import { Outlet } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';

const CustomerDashboard = () => {
  return (
    <MainLayout role="customer">
      <Outlet />
    </MainLayout>
  );
};

export default CustomerDashboard;