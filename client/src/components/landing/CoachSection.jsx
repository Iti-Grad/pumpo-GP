import { Avatar, Box, Chip, Container, IconButton, Typography } from '@mui/material';
import { Instagram, Language, Twitter, WorkspacePremium, YouTube } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import SectionTitle from './SectionTitle';

const SOCIAL = { instagram: Instagram, youtube: YouTube, twitter: Twitter, website: Language };

/** Only web addresses: the links are typed in by hand, and may lack the https:// */
const webAddress = (link) => {
  try {
    const url = new URL(/^https?:\/\//i.test(link) ? link : `https://${link}`);
    return url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
};

export default function CoachSection({ coach }) {
  const { t } = useLanguage();

  const links = Object.entries(SOCIAL)
    .map(([name, Icon]) => ({ name, Icon, href: coach.socialLinks[name] && webAddress(coach.socialLinks[name].trim()) }))
    .filter((link) => link.href);

  return (
    <Box id="coach" component="section" sx={{ py: { xs: 8, md: 12 }, borderTop: '1px solid rgba(255,255,255,0.05)', scrollMarginTop: 80 }}>
      <Container maxWidth="md">
        <SectionTitle label={t('landing.coach.label')} title={coach.fullName} />
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'center', sm: 'flex-start' }, gap: 4 }}>
          <Avatar src={coach.avatar || undefined} alt={coach.fullName} sx={{ width: 180, height: 180, bgcolor: '#1c1c1c', color: 'primary.main', fontSize: '4rem', fontWeight: 900, border: '3px solid', borderColor: 'primary.main' }}>
            {coach.fullName[0].toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {coach.experience > 0 && <Typography sx={{ color: 'primary.main', fontWeight: 800, mb: 1 }}>{t('landing.coach.experience', { years: coach.experience })}</Typography>}
            {coach.bio && <Typography dir="auto" sx={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{coach.bio}</Typography>}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
              {coach.specializations.map((item) => <Chip key={item} label={item} sx={{ bgcolor: 'rgba(198,241,53,0.1)', color: 'primary.main', fontWeight: 700 }} />)}
            </Box>
            {coach.certifications.map((item) => (
              <Typography key={item} sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'rgba(255,255,255,0.7)', mt: 1.5 }}>
                <WorkspacePremium sx={{ color: 'primary.main', fontSize: 20 }} />{item}
              </Typography>
            ))}
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              {links.map(({ name, Icon, href }) => (
                <IconButton key={name} component="a" href={href} target="_blank" rel="noopener noreferrer" aria-label={name} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.06)' }}><Icon /></IconButton>
              ))}
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
