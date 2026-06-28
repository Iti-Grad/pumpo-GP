import {
  Box,
  Typography,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
  Person as PersonIcon,
  Payment as PaymentIcon,
  BugReport as BugReportIcon,
  Email as EmailIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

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
        a: 'Your assigned coach sets your nutrition targets. They appear at the top of the Nutrition page once configured.',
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
        q: 'How do I request a coach?',
        a: 'Visit your Profile page and use the "Request Coach" option to link with an available coach on the platform.',
      },
    ],
  },
  {
    category: 'Payments',
    icon: <PaymentIcon />,
    questions: [
      {
        q: 'What payment methods are accepted?',
        a: 'Pumpo accepts all major credit and debit cards via Stripe. Payments are processed securely.',
      },
      {
        q: 'How do I view my payment history?',
        a: 'Payment history is available in your Profile page under the Subscription section.',
      },
    ],
  },
];

const CONTACT_EMAIL = 'support@pumpo.app';

export default function Support() {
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
            fontFamily: FONT,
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
            fontFamily: FONT,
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
            fontFamily: FONT,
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
                    fontFamily: FONT,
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
                        fontFamily: FONT,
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
                        fontFamily: FONT,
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

      {/* Contact Card */}
      <Box
        sx={{
          ...getGlowStripe(isDark),
          border: '1px solid',
          borderColor: getLimeAlpha(isDark, 0.25),
          borderRadius: 3,
          bgcolor: getLimeAlpha(isDark, 0.04),
          p: 3,
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: getLimeAlpha(isDark, 0.1),
              border: '1px solid',
              borderColor: getLimeAlpha(isDark, 0.3),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: accent,
              flexShrink: 0,
            }}
          >
            <EmailIcon />
          </Box>
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 800,
                fontFamily: FONT,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                fontSize: '0.75rem',
                color: 'text.primary',
              }}
            >
              Still need help?
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontFamily: FONT,
                letterSpacing: 0.3,
              }}
            >
              Our support team typically responds within 24 hours.
            </Typography>
          </Box>
        </Box>

        <Chip
          icon={<BugReportIcon sx={{ fontSize: '0.9rem !important' }} />}
          label={`Email ${CONTACT_EMAIL}`}
          component="a"
          href={`mailto:${CONTACT_EMAIL}`}
          clickable
          sx={{
            bgcolor: accent,
            color: isDark ? '#0A0A0A' : 'white',
            fontWeight: 800,
            fontFamily: FONT,
            letterSpacing: 1,
            textTransform: 'uppercase',
            fontSize: '0.7rem',
            height: 36,
            boxShadow: '0 4px 14px rgba(198,241,53,0.25)',
            '&:hover': {
              bgcolor: accent,
              boxShadow: '0 6px 20px rgba(198,241,53,0.4)',
              transform: 'translateY(-1px)',
            },
            transition: 'all 0.2s ease',
            '& .MuiChip-icon': { color: isDark ? '#0A0A0A' : 'white' },
          }}
        />
      </Box>
    </Box>
  );
}