import { Box, Button, Typography } from '@mui/material';
import { WhatsApp as WhatsAppIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import useFetched from '../../hooks/useFetched';
import { fetchPackageOfferService } from '../../services/packages.service';
import { whatsappLink } from '../../utils/whatsapp';

/** Shown only when the coach has saved a WhatsApp number */
export default function ContactCoach() {
  const { t } = useLanguage();
  const { data: offer } = useFetched('contact', fetchPackageOfferService);
  const href = whatsappLink(offer?.whatsappNumber);
  if (!href) return null;
  return (
    <Box sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <Box>
        <Typography sx={{ fontWeight: 800 }}>{t('contact_coach.title')}</Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{t('contact_coach.text')}</Typography>
      </Box>
      <Button component="a" href={href} target="_blank" rel="noopener noreferrer" variant="contained" sx={{ gap: 1, fontWeight: 800, bgcolor: '#128C7E', color: '#fff', '&:hover': { bgcolor: '#0f7569' } }}>
        <WhatsAppIcon sx={{ fontSize: 20 }} />{t('contact_coach.button')}
      </Button>
    </Box>
  );
}
