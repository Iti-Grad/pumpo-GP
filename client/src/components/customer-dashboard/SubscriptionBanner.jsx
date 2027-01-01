import { Link, useLocation } from 'react-router-dom';
import { Alert, AlertTitle, Button } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/formatDate';
import useSubscription from '../../hooks/useSubscription';

/** Tells a waiting or expired client why they cannot add anything, and what to do. */
const SubscriptionBanner = () => {
  const { pathname } = useLocation();
  const { t, lang } = useLanguage();
  const { state, endsAt } = useSubscription();
  if (state !== 'waiting' && state !== 'expired') return null;

  return (
    <Alert severity={state === 'waiting' ? 'info' : 'warning'} variant="outlined" sx={{ mb: 3, borderRadius: 2, '& .MuiAlert-icon': { marginRight: 0, marginInlineEnd: 1.5 } }}>
      <AlertTitle sx={{ fontWeight: 800 }}>{t(`customer.subscription.${state}_title`)}</AlertTitle>
      {t(`customer.subscription.${state}_text`, { date: formatDate(endsAt, lang) })}
      {pathname !== '/dashboard/payments' && (
        <div>
          <Button component={Link} to="/dashboard/payments" color="inherit" size="small" variant="outlined" sx={{ mt: 1.5, fontWeight: 700 }}>
            {t('packages.see')}
          </Button>
        </div>
      )}
    </Alert>
  );
};

export default SubscriptionBanner;
