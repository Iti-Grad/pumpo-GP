import { useEffect, useState, useRef } from 'react';
import {
  Box,
  Grid,
  Typography,
  Skeleton,
  Button,
  TextField,
  Slider,
  Chip,
  IconButton,
} from '@mui/material';
import {
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
  MonitorWeight as WeightIcon,
  BoltOutlined as EnergyIcon,
  AddPhotoAlternate as AddPhotoIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import toast from 'react-hot-toast';
import {
  useCustomerCheckins,
  useIsLoadingCheckins,
  useIsSubmittingCheckin,
  useFetchCheckins,
  useSubmitCheckin,
} from '../../store/customer/checkin/customerCheckinSelectors';

const SectionLabel = ({ children }) => (
  <Typography
    sx={{
      fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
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

const inputSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
    fontSize: '0.9rem',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
    '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
  },
  '& .MuiInputLabel-root': {
    fontFamily: '"Barlow Condensed", sans-serif',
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
    fontFamily: '"Barlow Condensed", sans-serif',
    fontSize: '0.65rem',
    fontWeight: 700,
    color: 'text.disabled',
  },
});

const PHOTO_SLOTS = ['Front', 'Side', 'Back'];

const EMPTY_FORM = {
  weight: '',
  energyLevel: 5,
  workoutAdherence: 80,
  nutritionAdherence: 80,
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

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSlider = (field) => (_, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoChange = (slot) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    setPhotos((prev) => ({ ...prev, [slot]: file }));
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhotoPreviews((prev) => ({ ...prev, [slot]: ev.target.result }));
    };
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
    try {
      await submitCheckin({
        weight: Number(form.weight),
        energyLevel: form.energyLevel,
        workoutAdherence: form.workoutAdherence,
        nutritionAdherence: form.nutritionAdherence,
        notes: form.notes,
        // TODO: upload photos to storage when backend supports it
        // photos: { front: photos.Front, side: photos.Side, back: photos.Back }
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

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 2.5,
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
            fontWeight: 900,
            fontSize: { xs: '1.6rem', md: '2rem' },
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: 'text.primary',
          }}
        >
          WEEKLY CHECK-IN
        </Typography>
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
            fontSize: '0.85rem',
            color: 'text.secondary',
            mt: 0.5,
          }}
        >
          Report your progress to your coach every week
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* ─── Check-in Form ─── */}
        <Grid item xs={12} lg={7}>
          <Box sx={cardSx}>
            <SectionLabel>This Week's Report</SectionLabel>

            {submitted ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CheckCircleIcon
                  sx={{
                    fontSize: '3rem',
                    color: getAccentColor(isDark),
                    mb: 2,
                    filter: `drop-shadow(0 0 12px ${getLimeAlpha(isDark, 0.5)})`,
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                    fontWeight: 900,
                    fontSize: '1.3rem',
                    letterSpacing: 2,
                    textTransform: 'uppercase',
                    color: 'text.primary',
                    mb: 1,
                  }}
                >
                  Check-in Submitted!
                </Typography>
                <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', mb: 3 }}>
                  Your coach will review your progress and get back to you.
                </Typography>
                <Button
                  onClick={() => setSubmitted(false)}
                  sx={{
                    fontFamily: '"Barlow Condensed", sans-serif',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    letterSpacing: 1.5,
                    color: getAccentColor(isDark),
                    border: '1px solid',
                    borderColor: getLimeAlpha(isDark, 0.2),
                    borderRadius: 1.5,
                    px: 2,
                    '&:hover': { borderColor: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.05) },
                  }}
                >
                  SUBMIT ANOTHER
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Weight */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <WeightIcon sx={{ fontSize: '1rem', color: getAccentColor(isDark) }} />
                    <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
                      Current Weight (kg) *
                    </Typography>
                  </Box>
                  <TextField
                    type="number"
                    placeholder="e.g. 75.5"
                    value={form.weight}
                    onChange={handleChange('weight')}
                    size="small"
                    sx={{ ...inputSx(isDark), width: 200 }}
                  />
                </Box>

                {/* Energy Level */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EnergyIcon sx={{ fontSize: '1rem', color: getAccentColor(isDark) }} />
                      <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
                        Energy Level
                      </Typography>
                    </Box>
                    <Chip
                      label={`${form.energyLevel}/10 — ${energyLabels[form.energyLevel] || ''}`}
                      size="small"
                      sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: getAccentColor(isDark), fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1 }}
                    />
                  </Box>
                  <Slider
                    value={form.energyLevel}
                    onChange={handleSlider('energyLevel')}
                    min={1} max={10} step={1}
                    marks={[{ value: 1, label: '1' }, { value: 5, label: '5' }, { value: 10, label: '10' }]}
                    sx={sliderSx(isDark)}
                  />
                </Box>

                {/* Workout Adherence */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <FitnessCenterIcon sx={{ fontSize: '1rem', color: getAccentColor(isDark) }} />
                      <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
                        Workout Adherence
                      </Typography>
                    </Box>
                    <Chip
                      label={`${form.workoutAdherence}%`}
                      size="small"
                      sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: getAccentColor(isDark), fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1 }}
                    />
                  </Box>
                  <Slider
                    value={form.workoutAdherence}
                    onChange={handleSlider('workoutAdherence')}
                    min={0} max={100} step={5}
                    marks={[{ value: 0, label: '0%' }, { value: 50, label: '50%' }, { value: 100, label: '100%' }]}
                    sx={sliderSx(isDark)}
                  />
                </Box>

                {/* Nutrition Adherence */}
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <RestaurantIcon sx={{ fontSize: '1rem', color: getAccentColor(isDark) }} />
                      <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
                        Nutrition Adherence
                      </Typography>
                    </Box>
                    <Chip
                      label={`${form.nutritionAdherence}%`}
                      size="small"
                      sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: getAccentColor(isDark), fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1 }}
                    />
                  </Box>
                  <Slider
                    value={form.nutritionAdherence}
                    onChange={handleSlider('nutritionAdherence')}
                    min={0} max={100} step={5}
                    marks={[{ value: 0, label: '0%' }, { value: 50, label: '50%' }, { value: 100, label: '100%' }]}
                    sx={sliderSx(isDark)}
                  />
                </Box>

                {/* Progress Photos */}
                <Box>
                  <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                    Progress Photos (optional)
                  </Typography>
                  <Grid container spacing={1.5}>
                    {PHOTO_SLOTS.map((slot) => (
                      <Grid item xs={4} key={slot}>
                        <input
                          type="file"
                          accept="image/*"
                          ref={fileRefs[slot]}
                          onChange={handlePhotoChange(slot)}
                          style={{ display: 'none' }}
                        />
                        <Box
                          onClick={() => !photoPreviews[slot] && fileRefs[slot].current?.click()}
                          sx={{
                            position: 'relative',
                            height: 120,
                            borderRadius: 2,
                            border: '2px dashed',
                            borderColor: photoPreviews[slot] ? getAccentColor(isDark) : getLimeAlpha(isDark, 0.15),
                            bgcolor: photoPreviews[slot] ? 'transparent' : getLimeAlpha(isDark, 0.02),
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: photoPreviews[slot] ? 'default' : 'pointer',
                            overflow: 'hidden',
                            transition: 'all 0.2s',
                            '&:hover': photoPreviews[slot] ? {} : {
                              borderColor: getAccentColor(isDark),
                              bgcolor: getLimeAlpha(isDark, 0.04),
                            },
                          }}
                        >
                          {photoPreviews[slot] ? (
                            <>
                              <Box
                                component="img"
                                src={photoPreviews[slot]}
                                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                              <IconButton
                                size="small"
                                onClick={(e) => { e.stopPropagation(); handleRemovePhoto(slot); }}
                                sx={{
                                  position: 'absolute',
                                  top: 4,
                                  right: 4,
                                  bgcolor: 'rgba(0,0,0,0.6)',
                                  color: 'white',
                                  p: 0.3,
                                  '&:hover': { bgcolor: 'rgba(239,68,68,0.8)' },
                                }}
                              >
                                <CloseIcon sx={{ fontSize: '0.8rem' }} />
                              </IconButton>
                            </>
                          ) : (
                            <>
                              <AddPhotoIcon sx={{ fontSize: '1.5rem', color: 'text.disabled', mb: 0.5 }} />
                              <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.disabled' }}>
                                {slot}
                              </Typography>
                            </>
                          )}
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>

                {/* Notes */}
                <Box>
                  <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
                    Notes to Coach
                  </Typography>
                  <TextField
                    multiline
                    rows={4}
                    placeholder="How did you feel this week? Any injuries, challenges, or wins to share?"
                    value={form.notes}
                    onChange={handleChange('notes')}
                    fullWidth
                    sx={inputSx(isDark)}
                  />
                </Box>

                {/* Submit */}
                <Button
                  startIcon={<SendIcon />}
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  fullWidth
                  sx={{
                    fontFamily: '"Barlow Condensed", sans-serif',
                    fontWeight: 900,
                    fontSize: '0.85rem',
                    letterSpacing: 2,
                    bgcolor: getAccentColor(isDark),
                    color: isDark ? '#0A0A0A' : 'white',
                    borderRadius: 2,
                    py: 1.5,
                    boxShadow: `0 4px 20px ${getLimeAlpha(isDark, 0.3)}`,
                    '&:hover': { bgcolor: getAccentColor(isDark), opacity: 0.9 },
                    '&.Mui-disabled': { opacity: 0.5 },
                  }}
                >
                  {isSubmitting ? 'SUBMITTING...' : 'SUBMIT WEEKLY CHECK-IN'}
                </Button>
              </Box>
            )}
          </Box>
        </Grid>

        {/* ─── Coach Feedback History ─── */}
        <Grid item xs={12} lg={5}>
          <Box sx={cardSx}>
            <SectionLabel>Coach Feedback History</SectionLabel>
            {isLoading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={100} sx={skeletonSx} />
                ))}
              </Box>
            ) : checkins.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {checkins.map((checkin) => (
                  <Box
                    key={checkin._id}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: getLimeAlpha(isDark, 0.02),
                      '&:hover': { borderColor: getLimeAlpha(isDark, 0.15) },
                      transition: 'border-color 0.2s',
                    }}
                  >
                    <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled', mb: 1 }}>
                      {checkin.weekStartDate
                        ? `Week of ${new Date(checkin.weekStartDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : checkin.createdAt
                        ? new Date(checkin.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '—'}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1, mb: checkin.aiFeedback ? 1.5 : 0, flexWrap: 'wrap' }}>
                      {checkin.workoutAdherence !== undefined && (
                        <Chip
                          icon={<FitnessCenterIcon sx={{ fontSize: '0.75rem !important' }} />}
                          label={`Workout ${checkin.workoutAdherence}%`}
                          size="small"
                          sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: getAccentColor(isDark), fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem' }}
                        />
                      )}
                      {checkin.nutritionAdherence !== undefined && (
                        <Chip
                          icon={<RestaurantIcon sx={{ fontSize: '0.75rem !important' }} />}
                          label={`Nutrition ${checkin.nutritionAdherence}%`}
                          size="small"
                          sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: '#38bdf8', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem' }}
                        />
                      )}
                    </Box>

                    {checkin.aiFeedback && (
                      <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: getLimeAlpha(isDark, 0.04), border: '1px solid', borderColor: getLimeAlpha(isDark, 0.1) }}>
                        <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', color: getAccentColor(isDark), mb: 0.5 }}>
                          Coach Feedback
                        </Typography>
                        <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', fontStyle: 'italic', lineHeight: 1.6 }}>
                          "{checkin.aiFeedback}"
                        </Typography>
                      </Box>
                    )}
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <CheckCircleIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                  No feedback yet
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.disabled', mt: 0.5 }}>
                  Submit your first check-in to get coach feedback
                </Typography>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomerCheckIn;