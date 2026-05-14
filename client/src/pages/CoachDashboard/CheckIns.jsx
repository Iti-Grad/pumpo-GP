import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  IconButton,
  useTheme,
  Divider,
  LinearProgress,
  TextField,
  Checkbox,
  FormControlLabel,
  Paper
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Send,
  AttachFile,
  Mic,
  TrendingDown,
  History as HistoryIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon
} from '@mui/icons-material';

const CheckIns = () => {
  const theme = useTheme();

  const weightData = [
    { day: 'MON', val: 188.2 },
    { day: 'TUE', val: 187.5 },
    { day: 'WED', val: 187.8 },
    { day: 'THU', val: 187.2 },
    { day: 'FRI', val: 187.0 },
    { day: 'SAT', val: 186.8 },
    { day: 'SUN', val: 186.2, active: true },
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -1 }}>
          Coach Intelligence
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'background.paper', borderRadius: 3, px: 2, py: 0.5, border: `1px solid ${theme.palette.divider}` }}>
                <SearchIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
                <TextField 
                    variant="standard" 
                    placeholder="Search client data..." 
                    InputProps={{ disableUnderline: true, sx: { fontSize: 14 } }}
                />
            </Box>
            <IconButton size="small"><NotificationsIcon sx={{ fontSize: 20 }} /></IconButton>
            <IconButton size="small"><HistoryIcon sx={{ fontSize: 20 }} /></IconButton>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 800 }}>Marcus Jensen</Typography>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 12 }}>MJ</Avatar>
            </Box>
        </Box>
      </Box>

      {/* Breadcrumbs & Actions */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, letterSpacing: 1 }}>
            CLIENTS / MARCUS JENSEN / CHECK-IN REVIEW
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 900, mt: 1, letterSpacing: -1 }}>Week 12: Peak Phase Review</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            variant="outlined" 
            sx={{ 
                borderRadius: 3, 
                fontWeight: 800, 
                px: 3, 
                border: `1.5px solid ${theme.palette.divider}`,
                color: 'text.primary',
                textTransform: 'none'
            }}
          >
            Previous Week
          </Button>
          <Button 
            variant="contained" 
            startIcon={<ChevronRight />} 
            sx={{ 
                borderRadius: 3, 
                fontWeight: 900, 
                px: 3, 
                bgcolor: 'primary.main', 
                color: 'primary.contrastText',
                boxShadow: `0 8px 20px ${theme.palette.primary.main}40`,
                textTransform: 'none'
            }}
          >
            Submit Evaluation
          </Button>
        </Box>
      </Box>

      {/* Main Grid Content */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', lg: '380px 1fr' }, 
        gap: 4,
        mb: 4
      }}>
        {/* Left Column: Feedback & Weight */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Weekly Feedback Card */}
          <Card sx={{ borderRadius: 5, border: `1px solid ${theme.palette.divider}`, boxShadow: 'none' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: 0.5 }}>Weekly Feedback</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>Submitted: Oct 24, 08:30 AM</Typography>
              </Box>
              
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', letterSpacing: 0.5 }}>HOW WAS YOUR OVERALL ENERGY THIS WEEK?</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 900 }}>8.5 / 10</Typography>
                </Box>
                <LinearProgress variant="determinate" value={85} sx={{ height: 8, borderRadius: 4, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' } }} />
              </Box>

              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', letterSpacing: 0.5 }}>ADHERENCE TO THE NUTRITION PLAN?</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 900 }}>95%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={95} sx={{ height: 8, borderRadius: 4, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' } }} />
              </Box>

              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 2, letterSpacing: 0.5 }}>QUALITATIVE NOTES</Typography>
              <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.primary', lineHeight: 1.8, opacity: 0.8, bgcolor: 'background.default', p: 2, borderRadius: 3 }}>
                "Felt extremely strong during the RPE 9 deadlift session. Sleep was slightly disrupted on Wednesday, but recovery seems to be catching up. Increased water intake helped with late-night hunger pangs."
              </Typography>
            </CardContent>
          </Card>

          {/* Weight Updates Card */}
          <Card sx={{ borderRadius: 5, border: `1px solid ${theme.palette.divider}`, boxShadow: 'none' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: 0.5 }}>Weight Updates</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>LAST 7 DAYS (LB)</Typography>
                </Box>
                <Chip 
                    icon={<TrendingDown sx={{ fontSize: 14, color: 'inherit !important' }} />} 
                    label="-1.2 lb vs LW" 
                    size="small" 
                    sx={{ bgcolor: 'rgba(5, 150, 105, 0.1)', color: '#059669', fontWeight: 900, fontSize: 10 }} 
                />
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, px: 1 }}>
                {weightData.map((d, i) => (
                    <Box key={i} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, flex: 1 }}>
                        <Box sx={{ 
                            width: '80%', 
                            height: (d.val - 180) * 10, 
                            bgcolor: d.active ? 'primary.main' : 'action.hover', 
                            borderRadius: '4px 4px 0 0',
                            position: 'relative'
                        }}>
                            {d.active && (
                                <Box sx={{ position: 'absolute', top: -25, left: '50%', transform: 'translateX(-50%)', bgcolor: 'text.primary', color: 'background.paper', px: 1, py: 0.2, borderRadius: 1, fontSize: 9, fontWeight: 900 }}>
                                    186.2
                                </Box>
                            )}
                        </Box>
                        <Typography variant="caption" sx={{ fontSize: 8, fontWeight: 800, color: 'text.secondary' }}>{d.day}</Typography>
                    </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Right Column: Progress Photos */}
        <Box>
          <Card sx={{ borderRadius: 5, border: `1px solid ${theme.palette.divider}`, boxShadow: 'none', height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: 0.5 }}>Progress Photos: Comparison</Typography>
                <Box sx={{ display: 'flex', bgcolor: 'action.hover', borderRadius: 2, p: 0.5 }}>
                    {['FRONT', 'SIDE', 'BACK'].map((view, i) => (
                        <Button key={i} size="small" sx={{ 
                            fontSize: 9, 
                            fontWeight: 900, 
                            minWidth: 60, 
                            color: i === 0 ? 'text.primary' : 'text.secondary',
                            bgcolor: i === 0 ? 'background.paper' : 'transparent',
                            borderRadius: 1.5,
                            boxShadow: i === 0 ? theme.shadows[1] : 'none',
                            '&:hover': { bgcolor: i === 0 ? 'background.paper' : 'transparent' }
                        }}>
                            {view}
                        </Button>
                    ))}
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, height: 500 }}>
                {/* Week 11 Photo */}
                <Box sx={{ position: 'relative', borderRadius: 4, overflow: 'hidden', bgcolor: 'background.default' }}>
                    <Box component="img" src="https://images.unsplash.com/photo-1583454110551-21f2fa2ec617?auto=format&fit=crop&q=80&w=400" sx={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }} />
                    <Chip label="WEEK 11" size="small" sx={{ position: 'absolute', top: 16, left: 16, bgcolor: 'rgba(0,0,0,0.6)', color: 'white', fontWeight: 900, fontSize: 9, borderRadius: 1 }} />
                </Box>
                {/* Week 12 Photo */}
                <Box sx={{ position: 'relative', borderRadius: 4, overflow: 'hidden', border: `3px solid ${theme.palette.primary.main}` }}>
                    <Box component="img" src="https://images.unsplash.com/photo-1583454110551-21f2fa2ec617?auto=format&fit=crop&q=80&w=400" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <Chip label="WEEK 12 (CURRENT)" size="small" sx={{ position: 'absolute', top: 16, left: 16, bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 900, fontSize: 9, borderRadius: 1 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Footer: Coach Feedback Response */}
      <Card sx={{ borderRadius: 5, border: `2px solid ${theme.palette.primary.main}`, boxShadow: 'none', overflow: 'hidden' }}>
        <Box sx={{ p: 2, bgcolor: 'rgba(198, 241, 53, 0.05)', borderBottom: `1px solid ${theme.palette.divider}`, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ p: 0.8, bgcolor: 'primary.main', borderRadius: 1, display: 'flex' }}>
                <Send sx={{ fontSize: 14, color: 'primary.contrastText', transform: 'rotate(-45deg)' }} />
            </Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: 0.5 }}>Coach Feedback Response</Typography>
        </Box>
        <CardContent sx={{ p: 4 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="Provide specific feedback on the progress photos, weight trends, and adjustments for Week 13..."
            variant="outlined"
            sx={{ 
                '& .MuiOutlinedInput-root': { 
                    borderRadius: 4, 
                    bgcolor: 'background.default',
                    fontSize: '0.9rem',
                    fontWeight: 500
                } 
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton size="small"><AttachFile fontSize="small" /></IconButton>
                <IconButton size="small"><Mic fontSize="small" /></IconButton>
            </Box>
            <Button 
                variant="contained" 
                sx={{ 
                    bgcolor: 'black', 
                    color: 'white', 
                    fontWeight: 900, 
                    borderRadius: 3, 
                    px: 4, 
                    py: 1,
                    '&:hover': { bgcolor: '#222' }
                }}
            >
                SEND RESPONSE
            </Button>
          </Box>
          <Box sx={{ mt: 3, display: 'flex', gap: 4 }}>
            <FormControlLabel 
                control={<Checkbox size="small" />} 
                label={<Typography variant="caption" sx={{ fontWeight: 700 }}>Update nutrition targets for Week 13</Typography>} 
            />
            <FormControlLabel 
                control={<Checkbox size="small" />} 
                label={<Typography variant="caption" sx={{ fontWeight: 700 }}>Schedule 1-on-1 check-in call</Typography>} 
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CheckIns;
