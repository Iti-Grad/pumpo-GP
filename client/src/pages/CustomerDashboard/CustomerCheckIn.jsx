import { useEffect, useState, useRef } from 'react';
import {
  Box,
  Typography,
  Skeleton,
  Button,
  TextField,
  Slider,
  Chip,
  IconButton,
  CircularProgress,
  Collapse,
} from '@mui/material';
import {
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  MonitorWeight as WeightIcon,
  BoltOutlined as EnergyIcon,
  AddPhotoAlternate as AddPhotoIcon,
  Close as CloseIcon,
  AutoAwesome as AIIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import toast from 'react-hot-toast';
import {
  useCustomerCheckins,
  useIsLoadingCheckins,
  useIsSubmittingCheckin,
  useFetchCheckins,
  useSubmitCheckin,
  useCheckinAnalysisMap,
  useLoadingAnalysisIds,
  useFetchCheckinAnalysis,
} from '../../store/customer/checkin/customerCheckinSelectors';
import {
  useSubmitProgressPhotos,
  useIsUploadingProgressPhotos,
} from '../../store/customer/progress/customerProgressSelectors';


const inputSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: FONT,
    fontSize: '0.9rem',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
    '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
  },
  '& .MuiInputLabel-root': {
    fontFamily: FONT,
    fontSize: '0.8rem',
    letterSpacing: 1,
    '&.Mui-focused': { color: getAccentColor(isDark) },
  },
});

const sliderSx = (isDark) => ({
  color: getAccentColor(isDark),
  '& .MuiSlider-thumb': {
    width: 18,
    height: 18,
    bgcolor: getAccentColor(isDark),
    boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.4)}`,
    '&:hover': { boxShadow: `0 0 12px ${getLimeAlpha(isDark, 0.6)}` },
  },
  '& .MuiSlider-track': { bgcolor: getAccentColor(isDark) },
  '& .MuiSlider-rail': { bgcolor: getLimeAlpha(isDark, 0.15) },
  '& .MuiSlider-mark': { bgcolor: getLimeAlpha(isDark, 0.3) },
  '& .MuiSlider-markLabel': {
    fontFamily: FONT,
    fontSize: '0.65rem',
    fontWeight: 700,
    color: 'text.disabled',
  },
});

const PHOTO_SLOTS = ['Front', 'Side', 'Back'];

const EMPTY_FORM = {
  weight: '',
  energyLevel: 5,
  notes: '',
};

const energyLabels = {
  1: 'Exhausted',
  3: 'Low',
  5: 'Moderate',
  7: 'Good',
  10: 'Peak',
};

const CustomerCheckIn = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const checkins = useCustomerCheckins();
  const isLoading = useIsLoadingCheckins();
  const isSubmitting = useIsSubmittingCheckin();
  const fetchCheckins = useFetchCheckins();
  const submitCheckin = useSubmitCheckin();

  const analysisMap          = useCheckinAnalysisMap();
  const loadingAnalysisIds   = useLoadingAnalysisIds();
  const fetchCheckinAnalysis = useFetchCheckinAnalysis();
  const [expandedId, setExpandedId] = useState(null);

  const submitProgressPhotos = useSubmitProgressPhotos();
  const isUploadingPhotos    = useIsUploadingProgressPhotos();

  const [form, setForm] = useState(EMPTY_FORM);
  const [photos, setPhotos] = useState({ Front: null, Side: null, Back: null });
  const [photoPreviews, setPhotoPreviews] = useState({ Front: null, Side: null, Back: null });
  const [submitted, setSubmitted] = useState(false);

  const fileRefs = {
    Front: useRef(null),
    Side: useRef(null),
    Back: useRef(null),
  };

  useEffect(() => {
    fetchCheckins();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  const handleSlider = (field) => (_, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handlePhotoChange = (slot) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    setPhotos((prev) => ({ ...prev, [slot]: file }));
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreviews((prev) => ({ ...prev, [slot]: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = (slot) => {
    setPhotos((prev) => ({ ...prev, [slot]: null }));
    setPhotoPreviews((prev) => ({ ...prev, [slot]: null }));
    if (fileRefs[slot].current) fileRefs[slot].current.value = '';
  };

  const handleSubmit = async () => {
    if (!form.weight) {
      toast.error('Please enter your current weight');
      return;
    }

    const anyPhoto  = photos.Front || photos.Side || photos.Back;
    const allPhotos = photos.Front && photos.Side && photos.Back;

    if (anyPhoto && !allPhotos) {
      toast.error('Please upload all 3 photos (Front, Side, Back) to attach them, or remove them all');
      return;
    }

    try {
      let progressPhotoId;

      if (allPhotos) {
        const newPhoto = await submitProgressPhotos({
          frontFile: photos.Front,
          sideFile: photos.Side,
          backFile: photos.Back,
        });
        progressPhotoId = newPhoto?._id;
      }

      await submitCheckin({
        weight: Number(form.weight),
        energyLevel: form.energyLevel,
        notes: form.notes,
        ...(progressPhotoId && { progressPhotoId }),
      });

      toast.success('Check-in submitted to your coach!');
      setSubmitted(true);
      setForm(EMPTY_FORM);
      setPhotos({ Front: null, Side: null, Back: null });
      setPhotoPreviews({ Front: null, Side: null, Back: null });
    } catch (err) {
      toast.error(err.message || 'Failed to submit check-in');
    }
  };

  const handleToggleAnalysis = async (checkinId) => {
    const next = expandedId === checkinId ? null : checkinId;
    setExpandedId(next);
    if (next && !analysisMap[checkinId]) {
      try {
        await fetchCheckinAnalysis(checkinId);
      } catch (err) {
        toast.error(err.message || 'Failed to load AI analysis');
      }
    }
  };

  const isBusy = isSubmitting || isUploadingPhotos;
  const accent = getAccentColor(isDark);

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 2.5,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
            WEEKLY CHECK-IN
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Report your progress to your coach every week
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}`, animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
          <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>Live</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={cardSx}>
          <SectionLabel>This Week's Report</SectionLabel>

          {submitted ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CheckCircleIcon sx={{ fontSize: '3rem', color: accent, mb: 2, filter: `drop-shadow(0 0 12px ${getLimeAlpha(isDark, 0.5)})` }} />
              <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.3rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary', mb: 1 }}>
                Check-in Submitted!
              </Typography>
              <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', mb: 3 }}>
                Your coach will review your progress and get back to you.
              </Typography>
              <Button
                onClick={() => setSubmitted(false)}
                sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, color: accent, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2), borderRadius: 1.5, px: 2, '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.05) } }}
              >
                SUBMIT ANOTHER
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <WeightIcon sx={{ fontSize: '1rem', color: accent }} />
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
                    Current Weight (kg) *
                  </Typography>
                </Box>
                <TextField type="number" placeholder="e.g. 75.5" value={form.weight} onChange={handleChange('weight')} size="small" sx={{ ...inputSx(isDark), width: 200 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EnergyIcon sx={{ fontSize: '1rem', color: accent }} />
                    <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
                      Energy Level
                    </Typography>
                  </Box>
                  <Chip label={`${form.energyLevel}/10 — ${energyLabels[form.energyLevel] || ''}`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1 }} />
                </Box>
                <Slider value={form.energyLevel} onChange={handleSlider('energyLevel')} min={1} max={10} step={1} marks={[{ value: 1, label: '1' }, { value: 5, label: '5' }, { value: 10, label: '10' }]} sx={sliderSx(isDark)} />
              </Box>

              <Box>
                <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                  Progress Photos (optional — upload all 3 to attach them)
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  {PHOTO_SLOTS.map((slot) => (
                    <Box key={slot} sx={{ flex: 1, minWidth: 0 }}>
                      <input type="file" accept="image/*" ref={fileRefs[slot]} onChange={handlePhotoChange(slot)} style={{ display: 'none' }} />
                      <Box
                        onClick={() => !photoPreviews[slot] && fileRefs[slot].current?.click()}
                        sx={{
                          position: 'relative', height: 160, borderRadius: 2, border: '2px dashed',
                          borderColor: photoPreviews[slot] ? accent : getLimeAlpha(isDark, 0.15),
                          bgcolor: photoPreviews[slot] ? 'transparent' : getLimeAlpha(isDark, 0.02),
                          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                          cursor: photoPreviews[slot] ? 'default' : 'pointer', overflow: 'hidden', transition: 'all 0.2s',
                          '&:hover': photoPreviews[slot] ? {} : { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.04) },
                        }}
                      >
                        {photoPreviews[slot] ? (
                          <>
                            <Box component="img" src={photoPreviews[slot]} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleRemovePhoto(slot); }} sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'rgba(0,0,0,0.6)', color: 'white', p: 0.3, '&:hover': { bgcolor: 'rgba(239,68,68,0.8)' } }}>
                              <CloseIcon sx={{ fontSize: '0.8rem' }} />
                            </IconButton>
                          </>
                        ) : (
                          <>
                            <AddPhotoIcon sx={{ fontSize: '2rem', color: getLimeAlpha(isDark, 0.25), mb: 0.8 }} />
                            <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.65rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>{slot}</Typography>
                            <Typography sx={{ fontFamily: FONT, fontSize: '0.6rem', letterSpacing: 0.5, color: 'text.disabled', mt: 0.3 }}>No photo added</Typography>
                          </>
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box>
                <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                  Notes to Coach
                </Typography>
                <TextField multiline rows={4} placeholder="How did you feel this week? Any injuries, challenges, or wins to share?" value={form.notes} onChange={handleChange('notes')} fullWidth sx={inputSx(isDark)} />
              </Box>

              <Button
                startIcon={isBusy ? <CircularProgress size={16} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <SendIcon />}
                onClick={handleSubmit}
                disabled={isBusy}
                fullWidth
                sx={{
                  fontFamily: FONT, fontWeight: 900, fontSize: '0.85rem', letterSpacing: 2,
                  bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, py: 1.5,
                  boxShadow: `0 4px 20px ${getLimeAlpha(isDark, 0.3)}`,
                  '&:hover': { bgcolor: accent, opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 },
                }}
              >
                {isUploadingPhotos ? 'UPLOADING PHOTOS...' : isSubmitting ? 'SUBMITTING...' : 'SUBMIT WEEKLY CHECK-IN'}
              </Button>
            </Box>
          )}
        </Box>

        <Box sx={cardSx}>
          <SectionLabel>Coach Feedback History</SectionLabel>
          {isLoading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {[1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={100} sx={skeletonSx} />)}
            </Box>
          ) : checkins.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {checkins.map((checkin) => {
                const isExpanded = expandedId === checkin._id;
                const isLoadingAnalysis = loadingAnalysisIds.includes(checkin._id);
                const analysis = analysisMap[checkin._id];

                // ADJUST: بدّل الأسماء دي بمجرد ما تشوف شكل الـ response الحقيقي من AnalysisService
                const analysisText = analysis?.summary || analysis?.feedback || analysis?.analysisText || analysis?.content || null;

                return (
                  <Box key={checkin._id} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.02), '&:hover': { borderColor: getLimeAlpha(isDark, 0.15) }, transition: 'border-color 0.2s' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled' }}>
                        {checkin.weekStartDate
                          ? `Week of ${new Date(checkin.weekStartDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
                          : checkin.createdAt
                          ? new Date(checkin.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                          : '—'}
                      </Typography>

                      <Button
                        size="small"
                        onClick={() => handleToggleAnalysis(checkin._id)}
                        startIcon={isLoadingAnalysis ? <CircularProgress size={12} /> : <AIIcon sx={{ fontSize: '0.9rem !important' }} />}
                        endIcon={<ExpandMoreIcon sx={{ fontSize: '1rem !important', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />}
                        sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.62rem', letterSpacing: 1, color: accent }}
                      >
                        AI ANALYSIS
                      </Button>
                    </Box>

                    <Collapse in={isExpanded}>
                      <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: getLimeAlpha(isDark, 0.04), border: '1px solid', borderColor: getLimeAlpha(isDark, 0.1), mt: 1 }}>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', color: accent, mb: 0.5 }}>
                          AI Analysis
                        </Typography>
                        {isLoadingAnalysis ? (
                          <Skeleton variant="text" height={40} sx={skeletonSx} />
                        ) : analysisText ? (
                          <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', fontStyle: 'italic', lineHeight: 1.6 }}>{analysisText}</Typography>
                        ) : (
                          <Typography sx={{ fontSize: '0.8rem', color: 'text.disabled' }}>No AI analysis available for this check-in yet.</Typography>
                        )}
                      </Box>
                    </Collapse>
                  </Box>
                );
              })}
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CheckCircleIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
              <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                No feedback yet
              </Typography>
              <Typography sx={{ fontSize: '0.78rem', color: 'text.disabled', mt: 0.5 }}>
                Submit your first check-in to get coach feedback
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default CustomerCheckIn;