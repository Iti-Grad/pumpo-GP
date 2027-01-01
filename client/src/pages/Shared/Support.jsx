import {
  Box,
  Typography,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
  Person as PersonIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import ContactCoach from '../../components/customer-dashboard/ContactCoach';
import { useUserRole } from '../../store/auth/authSelectors';
import { useThemeMode } from '../../context/ThemeContext';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../theme/glowStripe';


const FAQ_ITEMS = [
  {
    category: 'Workouts',
    icon: <FitnessCenterIcon />,
    questions: [
      {
        q: 'How do I log a workout?',
        a: 'Go to the Workouts page from the sidebar, then click "Add Workout Log". Fill in the exercise details and submit.',
      },
      {
        q: 'Can I edit a workout log after submitting?',
        a: 'Yes. Open the Workouts page, find your log, and use the edit action. Your coach will be notified of the update.',
      },
    ],
  },
  {
    category: 'Nutrition',
    icon: <RestaurantIcon />,
    questions: [
      {
        q: 'How do I track my daily nutrition?',
        a: 'Navigate to the Nutrition page and add your meals for the day. Your coach can view your logs and provide feedback.',
      },
      {
        q: 'Where can I see my nutrition targets?',
        a: 'Your coach sets your nutrition targets. They appear at the top of the Nutrition page once configured.',
      },
    ],
  },
  {
    category: 'Profile & Account',
    icon: <PersonIcon />,
    questions: [
      {
        q: 'How do I update my profile information?',
        a: 'Go to Profile from the sidebar or the top navigation menu. You can update your name, contact details, and fitness goals.',
      },
      {
        q: 'How do I contact my coach?',
        a: 'Use the WhatsApp button at the bottom of this page.',
      },
    ],
  },
  {
    category: 'Payments',
    icon: <PaymentIcon />,
    questions: [
      {
        q: 'What payment methods are accepted?',
        a: 'You choose a package on the My subscription page, pay your coach directly, and send the receipt on WhatsApp. The coach then activates your subscription.',
      },
      {
        q: 'How do I view my payment history?',
        a: 'Your payment history is at the bottom of the My subscription page.',
      },
    ],
  },
];


export default function Support() {
  const role = useUserRole();
  const { mode } = useThemeMode();
  const isDark   = mode === 'dark';
  const accent   = getAccentColor(isDark);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 900, mx: 'auto' }}>

      {/* Header */}
      <Box sx={{ mb: 5 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 800,
            color: 'text.disabled',
            letterSpacing: 3,
            fontSize: '0.65rem',
            textTransform: 'uppercase',
            display: 'block',
            mb: 1,
          }}
        >
          Pumpo / Help Center
        </Typography>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: 'text.primary',
            lineHeight: 1,
          }}
        >
          How can we{' '}
          <Box component="span" sx={{ color: accent }}>
            help you?
          </Box>
        </Typography>
        <Typography
          variant="body2"
          sx={{
            mt: 1.5,
            color: 'text.secondary',
            letterSpacing: 0.5,
            maxWidth: 480,
          }}
        >
          Browse the frequently asked questions below, or reach out to us directly via email.
        </Typography>
      </Box>

      {/* FAQ Sections */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {FAQ_ITEMS.map((section) => (
          <Grid item xs={12} key={section.category}>
            <Box
              sx={{
                ...getGlowStripe(isDark),
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
                bgcolor: 'background.paper',
                overflow: 'hidden',
                transition: 'border-color 0.3s',
                '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
              }}
            >
              {/* Section Header */}
              <Box
                sx={{
                  px: 3,
                  py: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box sx={{ color: accent, display: 'flex', alignItems: 'center' }}>
                  {section.icon}
                </Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: 2,
                    textTransform: 'uppercase',
                    fontSize: '0.75rem',
                    color: 'text.primary',
                  }}
                >
                  {section.category}
                </Typography>
              </Box>

              {/* Questions */}
              {section.questions.map((item, idx) => (
                <Accordion
                  key={idx}
                  elevation={0}
                  disableGutters
                  sx={{
                    bgcolor: 'transparent',
                    '&:before': { display: 'none' },
                    borderBottom:
                      idx < section.questions.length - 1
                        ? '1px solid'
                        : 'none',
                    borderColor: 'divider',
                  }}
                >
                  <AccordionSummary
                    expandIcon={
                      <ExpandMoreIcon sx={{ color: 'text.disabled', fontSize: '1rem' }} />
                    }
                    sx={{
                      px: 3,
                      minHeight: 48,
                      '&:hover': { bgcolor: getLimeAlpha(isDark, 0.03) },
                      '& .MuiAccordionSummary-content': { my: 0 },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        letterSpacing: 0.5,
                        color: 'text.primary',
                      }}
                    >
                      {item.q}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 3, pb: 2.5, pt: 0 }}>
                    <Typography
                      sx={{
                        fontSize: '0.78rem',
                        color: 'text.secondary',
                        lineHeight: 1.7,
                        letterSpacing: 0.3,
                      }}
                    >
                      {item.a}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          </Grid>
        ))}
      </Grid>

      {role === 'Customer' && <ContactCoach />}
    </Box>
  );
}
