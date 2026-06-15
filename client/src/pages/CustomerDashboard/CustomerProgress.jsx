import { useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  Skeleton,
  Chip,
} from '@mui/material';
import { ShowChart as ShowChartIcon } from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import {
  useCustomerScores,
  useIsLoadingCustomerScores,
  useFetchCustomerScores,
} from '../../store/customer/progress/customerProgressSelectors';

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
        <circle
          cx="60" cy="60" r={normalizedRadius}
          fill="none"
          stroke={getLimeAlpha(isDark, 0.08)}
          strokeWidth={stroke}
        />
        <circle
          cx="60" cy="60" r={normalizedRadius}
          fill="none"
          stroke={accent}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
            fontWeight: 900,
            fontSize: '1.6rem',
            color: 'text.primary',
            lineHeight: 1,
          }}
        >
          {value}
        </Typography>
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", sans-serif',
            fontWeight: 700,
            fontSize: '0.55rem',
            color: 'text.disabled',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          / 100
        </Typography>
      </Box>
    </Box>
  );
};

const CustomerProgress = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const scores = useCustomerScores();
  const isLoading = useIsLoadingCustomerScores();
  const fetchScores = useFetchCustomerScores();

  useEffect(() => {
    fetchScores();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const latestScore = scores[0] || null;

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
          PROGRESS
        </Typography>
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
            fontSize: '0.85rem',
            color: 'text.secondary',
            mt: 0.5,
          }}
        >
          Track your performance scores
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* ─── Latest Score ─── */}
        <Grid item xs={12} md={4}>
          {isLoading ? (
            <Skeleton variant="rounded" height={220} sx={skeletonSx} />
          ) : (
            <Box sx={{ ...cardSx, display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }}>
              <SectionLabel>Latest Score</SectionLabel>
              {latestScore ? (
                <>
                  <ScoreRing value={latestScore.adherenceScore ?? 0} isDark={isDark} />
                  <Typography
                    sx={{
                      fontFamily: '"Barlow Condensed", sans-serif',
                      fontWeight: 700,
                      fontSize: '0.65rem',
                      letterSpacing: 2,
                      textTransform: 'uppercase',
                      color: 'text.disabled',
                      mt: 2,
                    }}
                  >
                    Adherence Score
                  </Typography>
                  {latestScore.createdAt && (
                    <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', mt: 0.5 }}>
                      {new Date(latestScore.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </Typography>
                  )}
                </>
              ) : (
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <ShowChartIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                  <Typography
                    sx={{
                      fontFamily: '"Barlow Condensed", sans-serif',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      letterSpacing: 1.5,
                      textTransform: 'uppercase',
                      color: 'text.disabled',
                    }}
                  >
                    No scores yet
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Grid>

        {/* ─── Score History ─── */}
        <Grid item xs={12} md={8}>
          {isLoading ? (
            <Skeleton variant="rounded" height={220} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Score History</SectionLabel>
              {scores.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {scores.map((score) => (
                    <Box
                      key={score._id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        py: 1.2,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '&:last-child': { borderBottom: 'none' },
                      }}
                    >
                      {/* Score badge */}
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2,
                          bgcolor: getLimeAlpha(isDark, 0.08),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          border: '1px solid',
                          borderColor: getLimeAlpha(isDark, 0.15),
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                            fontWeight: 900,
                            fontSize: '1rem',
                            color: getAccentColor(isDark),
                          }}
                        >
                          {score.adherenceScore ?? '—'}
                        </Typography>
                      </Box>

                      {/* Info */}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        {score.feedback && (
                          <Typography
                            sx={{
                              fontSize: '0.8rem',
                              color: 'text.secondary',
                              fontStyle: 'italic',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            "{score.feedback}"
                          </Typography>
                        )}
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', mt: 0.3 }}>
                          {score.createdAt
                            ? new Date(score.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric', month: 'short', year: 'numeric',
                              })
                            : '—'}
                        </Typography>
                      </Box>

                      {/* Chip */}
                      <Chip
                        label={`${score.adherenceScore ?? 0}/100`}
                        size="small"
                        sx={{
                          bgcolor: getLimeAlpha(isDark, 0.08),
                          color: getAccentColor(isDark),
                          fontFamily: '"Barlow Condensed", sans-serif',
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          letterSpacing: 1,
                          flexShrink: 0,
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <ShowChartIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                  <Typography
                    sx={{
                      fontFamily: '"Barlow Condensed", sans-serif',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      letterSpacing: 1.5,
                      textTransform: 'uppercase',
                      color: 'text.disabled',
                    }}
                  >
                    No progress scores yet
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomerProgress;