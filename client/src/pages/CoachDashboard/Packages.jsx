import { useEffect, useState } from 'react';
import { Box, Button, Skeleton, Typography, useTheme } from '@mui/material';
import { Add as AddIcon, Inventory2Outlined as EmptyIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import usePackagesStore from '../../store/coach/packages/packagesStore';
import PackageCard from '../../components/coach-dashboard/packages/PackageCard';
import PackageFormModal from '../../components/coach-dashboard/packages/PackageFormModal';

export default function Packages() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const { packages, isLoading, isSaving, fetchPackages, createPackage, updatePackage } = usePackagesStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);

  useEffect(() => { fetchPackages(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNew = () => { setEditingPackage(null); setModalOpen(true); };
  const handleEdit = (pkg) => { setEditingPackage(pkg); setModalOpen(true); };

  const handleSubmit = async (data) => {
    try {
      if (editingPackage) {
        await updatePackage(editingPackage._id, data);
        toast.success(t('coach.packages.updated'));
      } else {
        await createPackage(data);
        toast.success(t('coach.packages.created'));
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || t('coach.packages.save_failed'));
    }
  };

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2, mb: 4 }}>
        <Box>
          <SectionLabel>{t('coach.dashboard')}</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.packages.title')}
          </Typography>
          <Typography sx={{ color: 'text.disabled', fontSize: '0.78rem', fontFamily: FONT, mt: 0.5 }}>
            {t('coach.packages.subtitle')}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon sx={{ fontSize: 18 }} />}
          onClick={handleNew}
          sx={{
            fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5,
            textTransform: 'uppercase', borderRadius: 2, px: 3, py: 1.2,
            bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
            boxShadow: `0 0 16px ${accent}40`,
            '&:hover': { bgcolor: accent, opacity: 0.9 },
          }}
        >
          {t('coach.packages.new_package')}
        </Button>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="rounded" height={220} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />
          ))}
        </Box>
      ) : packages.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8, color: 'text.disabled' }}>
          <EmptyIcon sx={{ fontSize: 40, mb: 1.5, opacity: 0.5 }} />
          <Typography sx={{ fontFamily: FONT, fontSize: '0.9rem' }}>
            {t('coach.packages.empty')}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
          {packages.map((pkg) => (
            <PackageCard key={pkg._id} pkg={pkg} accent={accent} isDark={isDark} onEdit={handleEdit} t={t} />
          ))}
        </Box>
      )}

      <PackageFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        editingPackage={editingPackage}
        isSaving={isSaving}
        accent={accent}
        isDark={isDark}
        t={t}
      />
    </Box>
  );
}
