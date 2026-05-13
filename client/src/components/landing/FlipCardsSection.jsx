import { Box, Typography, Container } from '@mui/material';
import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import GroupIcon from '@mui/icons-material/Group';
import BoltIcon from '@mui/icons-material/Bolt';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';

// Stat Ring Component
function StatRing({ value, label, size = 130 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [count, setCount] = useState(0);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const progress = isInView ? (value / 100) * circumference : 0;

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 1500;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const current = Math.min(Math.round((elapsed / duration) * value), value);
      setCount(current);
      if (current < value) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, value]);

  return (
    <Box ref={ref} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <Box sx={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="6"
          />
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke="#C6F135"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: isInView ? circumference - progress : circumference }}
            transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
          />
        </svg>
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography sx={{ fontWeight: 900, fontSize: '1.4rem', color: 'white' }}>
            {count}%
          </Typography>
        </Box>
      </Box>
      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: 2 }}>
        {label}
      </Typography>
    </Box>
  );
}

// FlipCard Component & Data
const cards = [
  {
    front: { icon: <FitnessCenterIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: 'AI COACHING' },
    back: { title: 'AI COACHING', desc: 'Personalized workout plans built from 8M+ real training sessions. Adapts every week based on your progress.' },
  },
  {
    front: { icon: <RestaurantIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: 'NUTRITION' },
    back: { title: 'NUTRITION', desc: 'Daily macro targets calculated from your BMR and TDEE. Updated automatically as your body changes.' },
  },
  {
    front: { icon: <ShowChartIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: 'ANALYTICS' },
    back: { title: 'ANALYTICS', desc: 'Track PRs, volume, and strength curves. See exactly how the algorithm adjusts your program.' },
  },
  {
    front: { icon: <GroupIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: 'COMMUNITY' },
    back: { title: 'COMMUNITY', desc: 'Public feed, coach-only content, and team challenges. Stay accountable with your crew.' },
  },
  {
    front: { icon: <BoltIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: 'REAL-TIME' },
    back: { title: 'REAL-TIME', desc: 'Log sets instantly with optimistic UI. Zero lag between your rep and the data update.' },
  },
  {
    front: { icon: <TrackChangesIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: 'GOAL TRACKING' },
    back: { title: 'GOAL TRACKING', desc: 'Set targets, track milestones, and get AI predictions on when you will hit your next PR.' },
  },
];

function FlipCard({ card }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <Box
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      sx={{ width: '100%', height: 260, perspective: '1000px', cursor: 'pointer' }}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
      >
        <Box sx={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', bgcolor: '#111',
          borderRadius: 4, border: '1px solid rgba(198, 241, 53, 0.1)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, p: 4
        }}>
          {card.front.icon}
          <Typography sx={{ fontWeight: 900, fontSize: '1rem', letterSpacing: 2, color: 'white', textAlign: 'center' }}>
            {card.front.title}
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', letterSpacing: 2 }}>
            HOVER TO EXPLORE
          </Typography>
        </Box>
        <Box sx={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)',
          bgcolor: '#111', borderRadius: 4, border: '1px solid rgba(198, 241, 53, 0.4)',
          display: 'flex', flexDirection: 'column', justifyContent: 'center', p: 4, gap: 2
        }}>
          <Box sx={{ width: 40, height: 3, bgcolor: 'primary.main', borderRadius: 2, mb: 1 }} />
          <Typography sx={{ fontWeight: 900, fontSize: '1rem', letterSpacing: 2, color: 'primary.main' }}>
            {card.back.title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, fontSize: '0.9rem' }}>
            {card.back.desc}
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
}

// Main Export Component
export default function FeatureGrid() {
  return (
    <Box sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A' }}>
      <Container maxWidth="lg">

        {/* Section Header */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="caption" sx={{
            color: 'primary.main', fontWeight: 900, letterSpacing: 4,
            fontSize: '0.75rem', display: 'block', mb: 6
          }}>
            EVERYTHING IN ONE ECOSYSTEM
          </Typography>

          {/* Stat Rings */}
          <Box sx={{
            display: 'flex', justifyContent: 'center', flexWrap: 'wrap',
            gap: { xs: 4, md: 10 }, mb: 8
          }}>
            <StatRing value={94} label="AI ACCURACY" />
            <StatRing value={78} label="FASTER GAINS" />
            <StatRing value={88} label="SATISFACTION" />
          </Box>

          <Typography variant="h2" sx={{
            fontWeight: 900, textTransform: 'uppercase', fontStyle: 'italic',
            fontSize: { xs: '2.5rem', md: '4rem' }, lineHeight: 1, color: 'white'
          }}>
            HOVER TO <Box component="span" sx={{ color: 'primary.main' }}>DISCOVER</Box>
          </Typography>
        </Box>

        {/* Cards Grid */}
        <Box sx={{
          display: 'grid', gap: 4,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }
        }}>
          {cards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <FlipCard card={card} />
            </motion.div>
          ))}
        </Box>

      </Container>
    </Box>
  );
}