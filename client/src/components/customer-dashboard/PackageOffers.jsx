import { useEffect, useState } from 'react';
import { Alert, Box, Button, Skeleton, Typography, useTheme } from '@mui/material';
import { WhatsApp as WhatsAppIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import useSubscription from '../../hooks/useSubscription';
import { fetchPackageOfferService } from '../../services/packages.service';
import useAuthStore from '../../store/auth/authStore';
import { getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';
import { formatMoney } from '../../utils/formatMoney';
import { whatsappLink } from '../../utils/whatsapp';
import EmptyState from '../ui/EmptyState';
import SectionLabel from '../ui/SectionLabel';

const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 2.5 };

/** What the client can buy. The button opens WhatsApp with the request already written. */
export default function PackageOffers() {
  const { t, lang } = useLanguage();
  const isDark = useTheme().palette.mode === 'dark';
  const user = useAuthStore((s) => s.user);
  const { state } = useSubscription();
  const [offer, setOffer] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchPackageOfferService().then(setOffer).catch(() => setFailed(true));
  }, []);

  if (failed) return <Alert severity="error" sx={{ mb: 4 }}>{t('packages.load_failed')}</Alert>;

  const messageFor = (pkg) => t(state === 'waiting' ? 'packages.message_new' : 'packages.message_renew', {
    package: pkg.title,
    price: formatMoney(pkg.price, lang, offer.currency),
    name: user?.profile?.fullName || user?.username,
    email: user?.email,
    interpolation: { escapeValue: false },
  });

  return (
    <Box sx={{ mb: 5 }}>
      <SectionLabel>{t('packages.title')}</SectionLabel>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem', mb: 2 }}>{t('packages.how')}</Typography>
      {offer && !offer.whatsappNumber && <Alert severity="info" sx={{ mb: 2 }}>{t('packages.no_whatsapp')}</Alert>}

      {!offer ? (
        <Box sx={grid}>
          {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={190} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
        </Box>
      ) : offer.packages.length === 0 ? (
        <EmptyState title={t('packages.empty')} compact />
      ) : (
        <Box sx={grid}>
          {offer.packages.map((pkg) => (
            <Box key={pkg._id} sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, display: 'flex', flexDirection: 'column' }}>
              <Typography sx={{ fontWeight: 900, fontSize: '1.05rem' }}>{pkg.title}</Typography>
              {pkg.description && <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>{pkg.description}</Typography>}
              <Typography sx={{ fontWeight: 900, fontSize: '1.6rem', color: 'primary.main', mt: 1.5 }}>
                {formatMoney(pkg.price, lang, offer.currency)}
              </Typography>
              <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', mb: 2 }}>{t('packages.days', { count: pkg.durationDays })}</Typography>
              {offer.whatsappNumber && (
                <Button
                  component="a" target="_blank" rel="noopener noreferrer"
                  href={whatsappLink(offer.whatsappNumber, messageFor(pkg))}
                  variant="contained"
                  sx={{ mt: 'auto', gap: 1, fontWeight: 800, bgcolor: '#128C7E', color: '#fff', '&:hover': { bgcolor: '#0f7569' } }}
                >
                  <WhatsAppIcon sx={{ fontSize: 20 }} />
                  {t(state === 'waiting' ? 'packages.subscribe' : 'packages.renew')}
                </Button>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
