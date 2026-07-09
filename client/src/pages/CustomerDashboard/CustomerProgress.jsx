import { useEffect, useState, useRef } from 'react';
import {
  Box,
  Grid,
  Typography,
  Skeleton,
  Chip,
  Button,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  ShowChart as ShowChartIcon,
  AddPhotoAlternate as AddPhotoIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  CloudUpload as UploadIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import toast from 'react-hot-toast';
import {
  useCustomerScores,
  useCustomerProgressPhotos,
  useIsLoadingCustomerScores,
  useIsLoadingProgressPhotos,
  useIsUploadingProgressPhotos,
  useFetchCustomerScores,
  useFetchProgressPhotos,
  useSubmitProgressPhotos,
  useDeleteProgressPhoto,
} from '../../store/customer/progress/customerProgressSelectors';

const SLOTS = ['front', 'side', 'back'];

const ScoreRing = ({ value, isDark }) => {
  const radius = 54;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = value > 0 ? Math.min(value / 100, 1) : 0;
  const strokeDashoffset = circumference - progress * circumference;
  const accent = getAccentColor(isDark);

  return (
    <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto' }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={normalizedRadius} fill="none" stroke={getLimeAlpha(isDark, 0.08)} strokeWidth={stroke} />
        <circle cx="60" cy="60" r={normalizedRadius} fill="none" stroke={accent} strokeWidth={stroke} strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.6rem', color: 'text.primary', lineHeight: 1 }}>{value}</Typography>
        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.55rem', color: 'text.disabled', letterSpacing: 1.5, textTransform: 'uppercase' }}>/ 100</Typography>
      </Box>
    </Box>
  );
};

const CustomerProgress = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const scores              = useCustomerScores();
  const progressPhotos      = useCustomerProgressPhotos();
  const isLoadingScores     = useIsLoadingCustomerScores();
  const isLoadingPhotos     = useIsLoadingProgressPhotos();
  const isUploading         = useIsUploadingProgressPhotos();
  const fetchScores         = useFetchCustomerScores();
  const fetchProgressPhotos = useFetchProgressPhotos();
  const submitProgressPhotos = useSubmitProgressPhotos();
  const deleteProgressPhoto  = useDeleteProgressPhoto();

  const [files, setFiles]       = useState({ front: null, side: null, back: null });
  const [previews, setPreviews] = useState({ front: null, side: null, back: null });
  const [deletingId, setDeletingId] = useState(null);

  const fileRefs = {
    front: useRef(null),
    side:  useRef(null),
    back:  useRef(null),
  };

  useEffect(() => {
    fetchScores();
    fetchProgressPhotos();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const latestScore = scores[0] || null;

  const handleFileChange = (slot) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    setFiles((prev) => ({ ...prev, [slot]: file }));
    const url = URL.createObjectURL(file);
    setPreviews((prev) => ({ ...prev, [slot]: url }));
  };

  const handleRemove = (slot) => {
    setFiles((prev)   => ({ ...prev, [slot]: null }));
    setPreviews((prev) => ({ ...prev, [slot]: null }));
    if (fileRefs[slot].current) fileRefs[slot].current.value = '';
  };

  const handleSubmit = async () => {
    if (!files.front || !files.side || !files.back) {
      toast.error('Please upload all three photos (front, side, back)');
      return;
    }
    try {
      await submitProgressPhotos({
        frontFile: files.front,
        sideFile:  files.side,
        backFile:  files.back,
      });
      toast.success('Progress photos uploaded successfully!');
      setFiles({ front: null, side: null, back: null });
      setPreviews({ front: null, side: null, back: null });
    } catch (err) {
      toast.error(err.message || 'Failed to upload photos');
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteProgressPhoto(id);
      toast.success('Photo deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete photo');
    } finally {
      setDeletingId(null);
    }
  };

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
  const allSelected = files.front && files.side && files.back;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
            PROGRESS
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Track your performance scores and body transformation
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}`, animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
          <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>Live</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* Latest Score */}
          {isLoadingScores ? (
            <Skeleton variant="rounded" height={220} sx={skeletonSx} />
          ) : (
            <Box sx={{ ...cardSx, display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }}>
              <SectionLabel>Latest Score</SectionLabel>
              {latestScore ? (
                <>
                  <ScoreRing value={latestScore.adherenceScore ?? 0} isDark={isDark} />
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled', mt: 2 }}>
                    Adherence Score
                  </Typography>
                  {latestScore.createdAt && (
                    <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', mt: 0.5 }}>
                      {new Date(latestScore.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </Typography>
                  )}
                </>
              ) : (
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <ShowChartIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.8rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                    No scores yet
                  </Typography>
                </Box>
              )}
            </Box>
          )}

        {/* Score History */}
          {isLoadingScores ? (
            <Skeleton variant="rounded" height={220} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Score History</SectionLabel>
              {scores.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {scores.map((score) => (
                    <Box
                      key={score._id}
                      sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.2, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}
                    >
                      <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.15) }}>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', color: accent }}>
                          {score.adherenceScore ?? '—'}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        {score.feedback && (
                          <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            "{score.feedback}"
                          </Typography>
                        )}
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', mt: 0.3 }}>
                          {score.createdAt ? new Date(score.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </Typography>
                      </Box>
                      <Chip label={`${score.adherenceScore ?? 0}/100`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, flexShrink: 0 }} />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <ShowChartIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                    No progress scores yet
                  </Typography>
                </Box>
              )}
            </Box>
          )}

        {/* Upload Progress Photos */}
          <Box sx={cardSx}>
            <SectionLabel>Progress Photos</SectionLabel>

            {/* Upload slots */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {SLOTS.map((slot) => (
                <Grid item xs={12} sm={4} key={slot}>
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileRefs[slot]}
                    onChange={handleFileChange(slot)}
                    style={{ display: 'none' }}
                  />
                  <Box
                    onClick={() => !previews[slot] && fileRefs[slot].current?.click()}
                    sx={{
                      position: 'relative',
                      height: 180,
                      borderRadius: 2,
                      border: '2px dashed',
                      borderColor: previews[slot] ? accent : getLimeAlpha(isDark, 0.15),
                      bgcolor: previews[slot] ? 'transparent' : getLimeAlpha(isDark, 0.02),
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: previews[slot] ? 'default' : 'pointer',
                      overflow: 'hidden',
                      transition: 'all 0.2s',
                      '&:hover': previews[slot] ? {} : { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.04) },
                    }}
                  >
                    {previews[slot] ? (
                      <>
                        <Box component="img" src={previews[slot]} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <IconButton
                          size="small"
                          onClick={(e) => { e.stopPropagation(); handleRemove(slot); }}
                          sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'rgba(0,0,0,0.6)', color: 'white', p: 0.4, '&:hover': { bgcolor: 'rgba(239,68,68,0.8)' } }}
                        >
                          <CloseIcon sx={{ fontSize: '0.8rem' }} />
                        </IconButton>
                      </>
                    ) : (
                      <>
                        <AddPhotoIcon sx={{ fontSize: '2rem', color: 'text.disabled', mb: 1 }} />
                        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                          {slot}
                        </Typography>
                        <Typography sx={{ fontFamily: FONT, fontSize: '0.65rem', color: 'text.disabled', mt: 0.5 }}>
                          Click to upload
                        </Typography>
                      </>
                    )}
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                startIcon={isUploading ? <CircularProgress size={14} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <UploadIcon />}
                onClick={handleSubmit}
                disabled={!allSelected || isUploading}
                sx={{
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  letterSpacing: 1.5,
                  bgcolor: accent,
                  color: isDark ? '#0A0A0A' : 'white',
                  borderRadius: 1.5,
                  px: 3,
                  py: 1,
                  boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`,
                  '&:hover': { bgcolor: accent, opacity: 0.9 },
                  '&.Mui-disabled': { opacity: 0.5 },
                }}
              >
                {isUploading ? 'UPLOADING...' : 'SUBMIT PHOTOS'}
              </Button>
            </Box>
          </Box>

        {/* Progress Photos History */}
          {isLoadingPhotos ? (
            <Skeleton variant="rounded" height={200} sx={skeletonSx} />
          ) : progressPhotos.length > 0 ? (
            <Box sx={cardSx}>
              <SectionLabel>Photo History</SectionLabel>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {progressPhotos.map((entry) => (
                  <Box
                    key={entry._id}
                    sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.02) }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled' }}>
                        {entry.createdAt ? new Date(entry.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(entry._id)}
                        disabled={deletingId === entry._id}
                        sx={{ color: 'text.disabled', '&:hover': { color: '#ef4444', bgcolor: 'rgba(239,68,68,0.08)' } }}
                      >
                        <DeleteIcon sx={{ fontSize: '1rem' }} />
                      </IconButton>
                    </Box>
                    <Grid container spacing={1}>
                      {['frontImage', 'sideImage', 'backImage'].map((key) => (
                        entry[key] && (
                          <Grid item xs={4} key={key}>
                            <Box
                              component="img"
                              src={entry[key]}
                              alt={key}
                              sx={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}
                            />
                            <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.disabled', mt: 0.5, textAlign: 'center' }}>
                              {key.replace('Image', '')}
                            </Typography>
                          </Grid>
                        )
                      ))}
                    </Grid>
                  </Box>
                ))}
              </Box>
            </Box>
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Photo History</SectionLabel>
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <AddPhotoIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                  No progress photos yet
                </Typography>
              </Box>
            </Box>
          )}

      </Box>
    </Box>
  );
};

export default CustomerProgress;