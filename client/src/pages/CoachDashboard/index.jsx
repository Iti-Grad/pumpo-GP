import React from 'react';
import { Outlet } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';

const CoachDashboard = () => {
  return (
    <MainLayout role="coach">
      <Outlet />
    </MainLayout>
  );
};

export default CoachDashboard;
