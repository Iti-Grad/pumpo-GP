import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Avatar,
  IconButton,
  useTheme,
  Stepper,
  Step,
  StepLabel,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress
} from '@mui/material';
import {
  PhotoCamera,
  Email,
  Phone,
  InfoOutlined,
  FitnessCenter,
  WaterDrop,
  Bolt,
  Spa,
  ArrowBack,
  Search
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const AddClient = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [goal, setGoal] = useState('fat-loss');

  const steps = ['Personal Profile', 'Physical Stats', 'Program Design'];

  const goals = [
    { id: 'muscle-gain', label: 'Muscle Gain', icon: <FitnessCenter /> },
    { id: 'fat-loss', label: 'Fat Loss', icon: <WaterDrop /> },
    { id: 'performance', label: 'Performance', icon: <Bolt /> },
    { id: 'wellness', label: 'Wellness', icon: <Spa /> },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Page Title (Breadcrumb style) */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -1, color: 'primary.main', mb: 0.5 }}>
          Onboard New Athlete
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          Initialize profile, metrics, and nutritional architecture.
        </Typography>
      </Box>

      {/* Stepper */}
      {/* <Box sx={{ mb: 6, maxWidth: 800, mx: 'auto' }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{
            '& .MuiStepIcon-root': { width: 32, height: 32 },
            '& .MuiStepIcon-root.Mui-active': { color: 'primary.main' },
            '& .MuiStepIcon-root.Mui-completed': { color: 'primary.main' },
            '& .MuiStepLabel-label': { fontWeight: 700, mt: 1, color: 'text.secondary' },
            '& .MuiStepLabel-label.Mui-active': { color: 'text.primary' }
        }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel>
                <Typography variant="caption" display="block" sx={{ opacity: 0.5, fontSize: 10, fontWeight: 800 }}>STEP 0{index + 1}</Typography>
                {label.toUpperCase()}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box> */}

      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, 
        gap: 4, 
        maxWidth: 1250, 
        mx: 'auto' 
      }}>
        {/* Left Column */}
        <Box>
          {/* Personal Information */}
          <Card sx={{ borderRadius: 5, mb: 4, boxShadow: 'none', border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                <Box sx={{ width: 6, height: 24, bgcolor: 'primary.main', borderRadius: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>Personal Information</Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>FULL NAME</Typography>
                  <TextField fullWidth placeholder="e.g. Johnathan Smith" variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' } }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>EMAIL ADDRESS</Typography>
                  <TextField fullWidth placeholder="john@example.com" variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' } }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>PHONE NUMBER</Typography>
                  <TextField fullWidth placeholder="+1 (555) 000-0000" variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' } }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>PROFILE PHOTO</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'background.default', color: 'text.secondary', border: `2px dashed ${theme.palette.divider}`, width: 56, height: 56 }}>
                      <PhotoCamera />
                    </Avatar>
                    <Button variant="outlined" size="small" sx={{ borderRadius: 2.5, textTransform: 'none', px: 3, fontWeight: 700, borderColor: 'primary.main', color: 'primary.main' }}>
                      Upload Image
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Initial Body Metrics */}
          <Card sx={{ borderRadius: 5, mb: 4, boxShadow: 'none', border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                <Box sx={{ width: 6, height: 24, bgcolor: 'primary.main', borderRadius: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>Initial Body Metrics</Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>CURRENT WEIGHT</Typography>
                  <TextField
                    fullWidth
                    defaultValue="00.0"
                    InputProps={{ endAdornment: <InputAdornment position="end"><Typography variant="caption" sx={{ fontWeight: 900 }}>KG</Typography></InputAdornment> }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' } }}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>HEIGHT</Typography>
                  <TextField
                    fullWidth
                    defaultValue="000"
                    InputProps={{ endAdornment: <InputAdornment position="end"><Typography variant="caption" sx={{ fontWeight: 900 }}>CM</Typography></InputAdornment> }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' } }}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>AGE</Typography>
                  <TextField fullWidth defaultValue="25" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' } }} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>BODY FAT %</Typography>
                  <TextField fullWidth defaultValue="15.0" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' } }} />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Program & Assignment */}
          <Card sx={{ borderRadius: 5, mb: 4, boxShadow: 'none', border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                <Box sx={{ width: 6, height: 24, bgcolor: 'primary.main', borderRadius: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>Program & Assignment</Typography>
              </Box>

              <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>WORKOUT TEMPLATE</Typography>
                  <Select fullWidth defaultValue="" displayEmpty sx={{ borderRadius: 3, bgcolor: 'background.default' }}>
                    <MenuItem value="" disabled><Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>Select a program...</Typography></MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>MEAL PLAN TIER</Typography>
                  <Select fullWidth defaultValue="" displayEmpty sx={{ borderRadius: 3, bgcolor: 'background.default' }}>
                    <MenuItem value="" disabled><Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>Select a tier...</Typography></MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>WEEKLY FREQUENCY</Typography>
                  <Select fullWidth defaultValue="4" sx={{ borderRadius: 3, bgcolor: 'background.default' }}>
                    <MenuItem value="4" sx={{ fontWeight: 600 }}>4 Days / Week</MenuItem>
                  </Select>
                </Grid>
              </Grid>

              <Typography variant="caption" sx={{ fontWeight: 800, mb: 2, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>PRIMARY GOAL</Typography>
              <Grid container spacing={2}>
                {goals.map((g) => (
                  <Grid item xs={6} sm={3} key={g.id}>
                    <Box
                      onClick={() => setGoal(g.id)}
                      sx={{
                        p: 3,
                        borderRadius: 4,
                        border: '2px solid',
                        borderColor: goal === g.id ? 'primary.main' : theme.palette.divider,
                        bgcolor: goal === g.id ? (theme.palette.mode === 'dark' ? 'rgba(198, 241, 53, 0.05)' : 'rgba(198, 241, 53, 0.1)') : 'background.default',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                        '&:hover': { borderColor: 'primary.main' }
                      }}
                    >
                      <Box sx={{ color: goal === g.id ? 'primary.main' : 'text.secondary' }}>
                        {React.cloneElement(g.icon, { fontSize: 'medium' })}
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.75rem' }}>{g.label.toUpperCase()}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between', mt: 6 }}>
            <Button variant="outlined" sx={{ borderRadius: 3, py: 1.5, px: 4, fontWeight: 800, borderColor: theme.palette.divider, color: 'text.primary', textTransform: 'none', letterSpacing: 0.5 }}>
              Save as Draft
            </Button>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="text"
                onClick={() => navigate(-1)}
                sx={{ borderRadius: 3, py: 1.5, px: 4, fontWeight: 800, bgcolor: 'action.hover', color: 'text.primary', textTransform: 'none' }}
              >
                Back
              </Button>
              <Button variant="contained" sx={{ borderRadius: 3, py: 1.5, px: 4, fontWeight: 900, bgcolor: 'primary.main', color: 'primary.contrastText', boxShadow: `0 8px 20px ${theme.palette.primary.main}40`, '&:hover': { bgcolor: 'primary.dark' }, textTransform: 'none' }}>
                Next: Confirm Physical Stats
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Right Column (Insights) */}
        <Box>
          <Card sx={{ 
            borderRadius: 5, 
            mb: 4, 
            bgcolor: theme.palette.mode === 'light' ? 'grey.900' : 'grey.100', 
            color: theme.palette.mode === 'light' ? 'common.white' : 'common.black', 
            border: 'none', 
            position: 'relative', 
            overflow: 'hidden',
            boxShadow: theme.palette.mode === 'light' ? '0 20px 40px rgba(0,0,0,0.2)' : '0 10px 30px rgba(0,0,0,0.05)'
          }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="caption" sx={{ opacity: 0.6, fontWeight: 800, letterSpacing: 1.5 }}>CALCULATED BMI</Typography>
              <Typography variant="h2" sx={{ fontWeight: 900, my: 2, color: 'primary.main' }}>--.-</Typography>
              <Typography variant="body2" sx={{ opacity: 0.8, lineHeight: 1.8, fontSize: '0.85rem' }}>
                Metric will automatically synchronize as physiological data points are captured.
              </Typography>
              <Box sx={{ mt: 6, pt: 3, borderTop: `1px solid ${theme.palette.mode === 'light' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <InfoOutlined sx={{ fontSize: 18, color: 'primary.main' }} />
                <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: 1 }}>CONSULT MEDICAL RECORDS</Typography>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: 5, border: `1px solid ${theme.palette.divider}`, boxShadow: 'none', bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: -0.3 }}>Onboarding Tip</Typography>
                <Bolt sx={{ color: 'primary.main', fontSize: 18 }} />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4, lineHeight: 1.8, fontSize: '0.85rem' }}>
                Establishing a baseline weight and body fat composition is critical for our AI engine to architect the initial 4-week performance forecast.
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <LinearProgress variant="determinate" value={33} sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' } }} />
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 900 }}>33%</Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>

    </Box>
  );
};

export default AddClient;
