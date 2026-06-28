import { useState } from 'react';
import {
  Box,
  Typography,
  Stack,
  Switch,
  Button,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Language as LanguageIcon,
  Lock as LockIcon,
  Notifications as NotificationsIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import toast from 'react-hot-toast';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionLabel = ({ children }) => (
  <Typography
    sx={{
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: '0.65rem',
      letterSpacing: 2.5,
      textTransform: 'uppercase',
      color: 'text.disabled',
      mb: 2,
    }}
  >
    {children}
  </Typography>
);

const SettingRow = ({ icon, title, description, control, isLast }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2,
      py: 1.8,
      borderBottom: isLast ? 'none' : '1px solid',
      borderColor: 'divider',
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ width: 36, height: 36, borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 0.5, color: 'text.primary' }}>
          {title}
        </Typography>
        {description && (
          <Typography sx={{ fontFamily: FONT, fontSize: '0.72rem', color: 'text.disabled', mt: 0.2, letterSpacing: 0.3 }}>
            {description}
          </Typography>
        )}
      </Box>
    </Box>
    <Box sx={{ flexShrink: 0 }}>{control}</Box>
  </Box>
);

export default function Settings() {
  const { mode, toggleTheme } = useThemeMode();
  const { lang, setLang, t }  = useLanguage();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const [notifPrefs, setNotifPrefs] = useState({
    workoutReminders:   true,
    nutritionReminders: true,
    coachMessages:      true,
    adherenceScores:    true,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  });
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const handleNotifToggle = (key) => {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePasswordSave = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error(t('settings.password_fill_all'));
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error(t('settings.password_no_match'));
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error(t('settings.password_min_length'));
      return;
    }
    setIsSavingPassword(true);
    try {
      // TODO: connect to PATCH /api/v1/users/change-password when backend is ready
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success(t('settings.password_updated'));
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || t('settings.password_fill_all'));
    } finally {
      setIsSavingPassword(false);
    }
  };

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 3,
    transition: 'border-color 0.3s',
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
  };

  const toggleGroupSx = {
    '& .MuiToggleButton-root': {
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: '0.65rem',
      letterSpacing: 1.5,
      px: 1.5,
      py: 0.5,
      border: '1px solid',
      borderColor: 'divider',
      color: 'text.disabled',
      textTransform: 'uppercase',
      '&.Mui-selected': {
        bgcolor: getLimeAlpha(isDark, 0.1),
        color: accent,
        borderColor: getLimeAlpha(isDark, 0.3),
        '&:hover': { bgcolor: getLimeAlpha(isDark, 0.15) },
      },
      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    },
  };

  const switchSx = {
    '& .MuiSwitch-switchBase.Mui-checked': { color: accent },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
      bgcolor: getLimeAlpha(isDark, 0.4),
    },
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      fontFamily: FONT,
      fontSize: '0.85rem',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
      '&.Mui-focused fieldset': { borderColor: accent },
    },
    '& .MuiInputLabel-root': {
      fontFamily: FONT,
      fontSize: '0.8rem',
      letterSpacing: 0.5,
      '&.Mui-focused': { color: accent },
    },
  };

  const NOTIF_ITEMS = [
    { key: 'workoutReminders',   label: t('settings.workout_reminders'),   desc: t('settings.workout_reminders_desc') },
    { key: 'nutritionReminders', label: t('settings.nutrition_reminders'),  desc: t('settings.nutrition_reminders_desc') },
    { key: 'coachMessages',      label: t('settings.coach_messages'),       desc: t('settings.coach_messages_desc') },
    { key: 'adherenceScores',    label: t('settings.adherence_scores'),     desc: t('settings.adherence_scores_desc') },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 720, mx: 'auto' }}>

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 800,
            color: 'text.disabled',
            letterSpacing: 3,
            fontSize: '0.65rem',
            fontFamily: FONT,
            textTransform: 'uppercase',
            display: 'block',
            mb: 1,
          }}
        >
          {t('settings.breadcrumb')}
        </Typography>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 900,
            fontFamily: FONT,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: 'text.primary',
            lineHeight: 1,
          }}
        >
          App{' '}
          <Box component="span" sx={{ color: accent }}>
            {t('settings.title').split(' ').pop()}
          </Box>
        </Typography>
      </Box>

      <Stack spacing={3}>

        {/* Appearance */}
        <Box sx={cardSx}>
          <SectionLabel>{t('settings.appearance')}</SectionLabel>
          <SettingRow
            icon={isDark
              ? <DarkModeIcon sx={{ color: accent, fontSize: '1.1rem' }} />
              : <LightModeIcon sx={{ color: accent, fontSize: '1.1rem' }} />
            }
            title={t('settings.theme')}
            description={isDark ? t('settings.theme_desc_dark') : t('settings.theme_desc_light')}
            control={
              <ToggleButtonGroup
                value={mode}
                exclusive
                onChange={(_, val) => { if (val && val !== mode) toggleTheme(); }}
                size="small"
                sx={toggleGroupSx}
              >
                <ToggleButton value="dark">{t('settings.theme_dark')}</ToggleButton>
                <ToggleButton value="light">{t('settings.theme_light')}</ToggleButton>
              </ToggleButtonGroup>
            }
          />
          <SettingRow
            icon={<LanguageIcon sx={{ color: accent, fontSize: '1.1rem' }} />}
            title={t('settings.language')}
            description={t('settings.language_desc')}
            isLast
            control={
              <ToggleButtonGroup
                value={lang}
                exclusive
                onChange={(_, val) => { if (val) setLang(val); }}
                size="small"
                sx={toggleGroupSx}
              >
                <ToggleButton value="en">EN</ToggleButton>
                <ToggleButton value="ar">AR</ToggleButton>
              </ToggleButtonGroup>
            }
          />
        </Box>

        {/* Notifications */}
        <Box sx={cardSx}>
          <SectionLabel>{t('settings.notifications_title')}</SectionLabel>
          {NOTIF_ITEMS.map((item, idx) => (
            <SettingRow
              key={item.key}
              icon={<NotificationsIcon sx={{ color: accent, fontSize: '1.1rem' }} />}
              title={item.label}
              description={item.desc}
              isLast={idx === NOTIF_ITEMS.length - 1}
              control={
                <Switch
                  checked={notifPrefs[item.key]}
                  onChange={() => handleNotifToggle(item.key)}
                  sx={switchSx}
                  size="small"
                />
              }
            />
          ))}
        </Box>

        {/* Security */}
        <Box sx={cardSx}>
          <SectionLabel>{t('settings.security')}</SectionLabel>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
            <LockIcon sx={{ color: accent, fontSize: '1.1rem' }} />
            <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', color: 'text.primary' }}>
              {t('settings.change_password')}
            </Typography>
          </Box>
          <Stack spacing={2}>
            <TextField
              label={t('settings.current_password')}
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
              fullWidth size="small" sx={inputSx}
            />
            <TextField
              label={t('settings.new_password')}
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
              fullWidth size="small" sx={inputSx}
            />
            <TextField
              label={t('settings.confirm_new_password')}
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              fullWidth size="small" sx={inputSx}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                startIcon={<SaveIcon />}
                onClick={handlePasswordSave}
                disabled={isSavingPassword}
                sx={{
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  bgcolor: accent,
                  color: isDark ? '#0A0A0A' : 'white',
                  borderRadius: 1.5,
                  px: 2.5,
                  py: 0.8,
                  boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`,
                  '&:hover': { bgcolor: accent, opacity: 0.9 },
                  '&.Mui-disabled': { opacity: 0.5 },
                }}
              >
                {isSavingPassword ? t('settings.saving') : t('settings.update_password')}
              </Button>
            </Box>
          </Stack>
        </Box>

      </Stack>
    </Box>
  );
}