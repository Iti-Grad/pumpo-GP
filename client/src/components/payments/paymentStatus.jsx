import { CancelOutlined as VoidedIcon, CheckCircleOutlined as CompletedIcon } from '@mui/icons-material';

export const PAYMENT_STATUS = {
  completed: { color: '#22c55e', icon: <CompletedIcon sx={{ fontSize: 12 }} /> },
  voided:    { color: '#ef4444', icon: <VoidedIcon sx={{ fontSize: 12 }} /> },
};
