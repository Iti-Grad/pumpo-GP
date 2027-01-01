import { Chip, useTheme } from '@mui/material';
import { useLanguage } from '../../../context/LanguageContext';
import { getAccentColor } from '../../../theme/glowStripe';
import { clientStatus } from '../../../utils/clientStatus';

const ClientStatusChip = ({ client, sx }) => {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const status = clientStatus(client);
  const color = {
    active: getAccentColor(theme.palette.mode === 'dark'),
    waiting: theme.palette.info.main,
    expired: theme.palette.warning.main,
    blocked: theme.palette.error.main,
  }[status];

  return (
    <Chip
      label={t(`coach.clients.state_${status}`)}
      size="small"
      sx={{
        height: 18, fontSize: '0.6rem', fontWeight: 800, letterSpacing: isRTL ? 0 : 1, borderRadius: 1,
        bgcolor: `${color}1A`, color, ...sx,
      }}
    />
  );
};

export default ClientStatusChip;
