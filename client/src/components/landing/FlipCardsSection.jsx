import { Box, Typography, Container } from '@mui/material';
import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import GroupIcon from '@mui/icons-material/Group';
import BoltIcon from '@mui/icons-material/Bolt';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import { useLanguage } from '../../context/LanguageContext';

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
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke="#C6F135" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: isInView ? circumference - progress : circumference }}
            transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
          />
        </svg>
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography sx={{ fontWeight: 900, fontSize: '1.4rem', color: 'white' }}>{count}%</Typography>
        </Box>
      </Box>
      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: 2 }}>
        {label}
      </Typography>
    </Box>
  );
}

function FlipCard({ front, back, hintText }) {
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
        {/* Front */}
        <Box sx={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          bgcolor: '#111', borderRadius: 4, border: '1px solid rgba(198, 241, 53, 0.1)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, p: 4
        }}>
          {front.icon}
          <Typography sx={{ fontWeight: 900, fontSize: '1rem', letterSpacing: 2, color: 'white', textAlign: 'center' }}>
            {front.title}
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', letterSpacing: 2 }}>
            {hintText}
          </Typography>
        </Box>

        {/* Back */}
        <Box sx={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)', bgcolor: '#111', borderRadius: 4,
          border: '1px solid rgba(198, 241, 53, 0.4)', boxShadow: '0 0 40px rgba(198, 241, 53, 0.15)',
          display: 'flex', flexDirection: 'column', justifyContent: 'center', p: 4, gap: 2
        }}>
          <Box sx={{ width: 40, height: 3, bgcolor: 'primary.main', borderRadius: 2, mb: 1 }} />
          <Typography sx={{ fontWeight: 900, fontSize: '1rem', letterSpacing: 2, color: 'primary.main' }}>
            {back.title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, fontSize: '0.9rem' }}>
            {back.desc}
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
}

export default function FeatureGrid() {
  const { t } = useLanguage();

  const cards = [
    {
      front: { icon: <FitnessCenterIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: t('landing.flip_cards.ai_coaching_title') },
      back: { title: t('landing.flip_cards.ai_coaching_title'), desc: t('landing.flip_cards.ai_coaching_desc') },
    },
    {
      front: { icon: <RestaurantIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: t('landing.flip_cards.nutrition_title') },
      back: { title: t('landing.flip_cards.nutrition_title'), desc: t('landing.flip_cards.nutrition_desc') },
    },
    {
      front: { icon: <ShowChartIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: t('landing.flip_cards.analytics_title') },
      back: { title: t('landing.flip_cards.analytics_title'), desc: t('landing.flip_cards.analytics_desc') },
    },
    {
      front: { icon: <GroupIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: t('landing.flip_cards.community_title') },
      back: { title: t('landing.flip_cards.community_title'), desc: t('landing.flip_cards.community_desc') },
    },
    {
      front: { icon: <BoltIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: t('landing.flip_cards.realtime_title') },
      back: { title: t('landing.flip_cards.realtime_title'), desc: t('landing.flip_cards.realtime_desc') },
    },
    {
      front: { icon: <TrackChangesIcon sx={{ fontSize: 48, color: 'primary.main' }} />, title: t('landing.flip_cards.goal_title') },
      back: { title: t('landing.flip_cards.goal_title'), desc: t('landing.flip_cards.goal_desc') },
    },
  ];

  return (
    <Box sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A' }}>
      <Container maxWidth="lg">

        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 4, fontSize: '0.75rem', display: 'block', mb: 6 }}>
            {t('landing.flip_cards.label')}
          </Typography>

          {/* Stat Rings */}
          <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: { xs: 4, md: 10 }, mb: 8 }}>
            <StatRing value={94} label={t('landing.features.stat_accuracy')} />
            <StatRing value={78} label={t('landing.features.stat_gains')} />
            <StatRing value={88} label={t('landing.features.stat_satisfaction')} />
          </Box>

          <Typography variant="h2" sx={{ fontWeight: 900, textTransform: 'uppercase', fontStyle: 'italic', fontSize: { xs: '2.5rem', md: '4rem' }, lineHeight: 1, color: 'white' }}>
            {t('landing.flip_cards.headline_1')}{' '}
            <Box component="span" sx={{ color: 'primary.main' }}>{t('landing.flip_cards.headline_2')}</Box>
          </Typography>
        </Box>

        {/* Cards Grid */}
        <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' } }}>
          {cards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <FlipCard front={card.front} back={card.back} hintText={t('landing.flip_cards.hover_hint')} />
            </motion.div>
          ))}
        </Box>

      </Container>
    </Box>
  );
}