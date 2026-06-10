import { useState } from 'react';
import { Box, Typography, Container, Chip, TextField, InputAdornment, useTheme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CoachCard from '../components/coach/CoachCard';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import ThemeSwitcher from '../components/ui/ThemeSwitcher';
import { useLanguage } from '../context/LanguageContext';
import { coaches } from '../data/coaches';

const filterOptions = [
  { id: 'all', labelKey: 'filter_all', value: '' },
  { id: 'strength', labelKey: 'filter_strength', value: 'Strength & Power' },
  { id: 'fat_loss', labelKey: 'filter_fat_loss', value: 'Fat Loss' },
  { id: 'muscle', labelKey: 'filter_muscle', value: 'Muscle Building' },
  { id: 'flexibility', labelKey: 'filter_flexibility', value: 'Flexibility & Recovery' },
  { id: 'functional', labelKey: 'filter_functional', value: 'Functional Fitness' },
  { id: 'womens', labelKey: 'filter_womens', value: "Women's Wellness" },
];

export default function CoachesPage() {
  const theme = useTheme();
  const { t, lang } = useLanguage();
  const isArabic = lang === 'ar';
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');

  const activeFilterValue = filterOptions.find((option) => option.id === activeFilter)?.value || '';
  const filtered = coaches.filter((c) => {
    const coachName = isArabic ? c.name_ar || c.name : c.name;
    const coachSpecialty = isArabic ? c.specialty_ar || c.specialty : c.specialty;
    const coachTags = isArabic && c.tags_ar ? c.tags_ar : c.tags;
    const lowerSearch = search.toLowerCase();

    const matchSpec = activeFilter === 'all' || c.specialty === activeFilterValue;
    const matchSearch =
      search === '' ||
      coachName.toLowerCase().includes(lowerSearch) ||
      coachSpecialty.toLowerCase().includes(lowerSearch) ||
      coachTags.some((tag) => tag.toLowerCase().includes(lowerSearch));
    return matchSpec && matchSearch;
  });

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', pt: { xs: 10, md: 12 }, pb: 10, color: 'text.primary' }}>
      <LanguageSwitcher />
      <ThemeSwitcher />
      <Container maxWidth="lg">
        {/* Page Header */}
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography
            sx={{
              color: 'primary.main',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              mb: 2,
            }}
          >
            {t('find_your_coach')}
          </Typography>
          <Typography
            variant="h1"
            sx={{
              color: 'text.primary',
              fontWeight: 800,
              fontSize: { xs: '32px', md: '52px' },
              lineHeight: 1.05,
              mb: 2,
            }}
          >
            {t('world_class_coaches')}{' '}
            <Box component="span" sx={{ color: 'primary.main' }}>
              {t('world_class')}
            </Box>
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '16px', maxWidth: 520, mx: 'auto' }}>
            {t('coaches_subtitle')}
          </Typography>
        </Box>

        {/* Search */}
        <Box sx={{ maxWidth: 480, mx: 'auto', mb: 4 }}>
          <TextField
            fullWidth
            placeholder={t('search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: theme.palette.mode === 'dark' ? '#141414' : '#EFEFEF',
                borderRadius: '12px',
                color: theme.palette.text.primary,
                '& fieldset': { borderColor: theme.palette.divider },
                '&:hover fieldset': { borderColor: theme.palette.primary.main },
                '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main },
              },
              '& input::placeholder': { color: theme.palette.text.secondary },
            }}
          />
        </Box>

        {/* Filters */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'center', mb: 6 }}>
          {filterOptions.map((option) => (
            <Chip
              key={option.id}
              label={t(option.labelKey)}
              onClick={() => setActiveFilter(option.id)}
              sx={{
                bgcolor: activeFilter === option.id ? 'primary.main' : theme.palette.mode === 'dark' ? '#141414' : '#F0F0F0',
                color: activeFilter === option.id ? theme.palette.text.primary : theme.palette.text.secondary,
                border: activeFilter === option.id ? `1px solid ${theme.palette.primary.main}` : `1px solid ${theme.palette.divider}`,
                fontWeight: activeFilter === option.id ? 700 : 400,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  bgcolor: activeFilter === option.id ? 'primary.main' : theme.palette.mode === 'dark' ? '#1A1A1A' : '#E5E5E5',
                },
              }}
            />
          ))}
        </Box>

        {/* Results count */}
        <Typography sx={{ color: 'text.secondary', fontSize: '13px', mb: 3 }}>
          {filtered.length === 1
            ? t('coaches_found_one')
            : t('coaches_found', { count: filtered.length })}
        </Typography>

        {/* Grid */}
        {filtered.length > 0 ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
              gap: 3,
            }}
          >
            {filtered.map((coach) => (
              <CoachCard key={coach.id} coach={coach} />
            ))}
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center', py: 12 }}>
            <Typography sx={{ color: 'text.secondary', fontSize: '40px', mb: 2 }}>🔍</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '16px' }}>
              {t('no_coaches_found')}
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
}