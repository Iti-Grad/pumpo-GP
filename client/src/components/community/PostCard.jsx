import { Box, Avatar, Typography, IconButton, Divider, Chip } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ShareIcon from '@mui/icons-material/Share';
import VerifiedIcon from '@mui/icons-material/Verified';

function RunnerImage() {
  return (
    <Box sx={{ width: '100%', height: 200, borderRadius: 1.5, overflow: 'hidden', mb: 1.25 }}>
      <svg
        viewBox="0 0 600 200"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a3a1a" />
            <stop offset="100%" stopColor="#0a0f0a" />
          </linearGradient>
          <radialGradient id="sun" cx="72%" cy="48%" r="18%">
            <stop offset="0%" stopColor="#ffcc00" stopOpacity="1" />
            <stop offset="60%" stopColor="#ff8800" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ff8800" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* sky */}
        <rect width="600" height="200" fill="url(#bg)" />

        {/* sun glow */}
        <circle cx="432" cy="96" r="110" fill="url(#sun)" />
        <circle cx="432" cy="96" r="22" fill="#ffdd44" opacity="0.95" />

        {/* stadium silhouette */}
        <ellipse cx="300" cy="185" rx="340" ry="55" fill="#0d1f0d" opacity="0.9" />

        {/* track lines */}
        <rect x="0" y="172" width="600" height="6"  fill="#1e3a1e" />
        <rect x="0" y="178" width="600" height="3"  fill="#c8f000" opacity="0.18" />
        <rect x="0" y="181" width="600" height="19" fill="#0a0f0a" />

        {/* ── runner body ── */}
        <g transform="translate(218,52)">
          {/* head */}
          <ellipse cx="14" cy="8"  rx="9"  ry="10" fill="#2a2a2a" />
          {/* torso */}
          <line x1="14" y1="18" x2="14" y2="58" stroke="#333" strokeWidth="6" strokeLinecap="round" />
          {/* left arm (back) */}
          <line x1="14" y1="28" x2="-6"  y2="48" stroke="#555"  strokeWidth="4" strokeLinecap="round" />
          {/* right arm (front — lime) */}
          <line x1="14" y1="28" x2="34"  y2="44" stroke="#c8f000" strokeWidth="4" strokeLinecap="round" />
          {/* left leg */}
          <line x1="14" y1="58" x2="-2"  y2="88" stroke="#444"  strokeWidth="5" strokeLinecap="round" />
          {/* right leg (stride — lime) */}
          <line x1="14" y1="58" x2="32"  y2="84" stroke="#c8f000" strokeWidth="5" strokeLinecap="round" />
          {/* left shoe */}
          <ellipse cx="-4"  cy="91" rx="7" ry="3.5" fill="#555" />
          {/* right shoe */}
          <ellipse cx="34"  cy="87" rx="7" ry="3.5" fill="#c8f000" opacity="0.9" />
        </g>

        {/* speed lines */}
        <line x1="30"  y1="100" x2="140" y2="100" stroke="#c8f000" strokeWidth="1.5" opacity="0.25" />
        <line x1="20"  y1="115" x2="120" y2="115" stroke="#c8f000" strokeWidth="1"   opacity="0.15" />
        <line x1="40"  y1="130" x2="160" y2="130" stroke="#c8f000" strokeWidth="1"   opacity="0.12" />

        {/* split label */}
        <text x="12" y="168" fill="#c8f000" fontSize="10" opacity="0.7" fontFamily="monospace">
          1:58.4 / 500m
        </text>
      </svg>
    </Box>
  );
}

export default function PostCard({ post }) {
  const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n);

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        p: 1.5,
        mb: 1.5,
        overflow: 'hidden',
      }}
    >
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Avatar
          sx={{
            bgcolor: 'primary.main',
            color: '#111',
            fontWeight: 700,
            width: 36,
            height: 36,
            fontSize: '0.8rem',
          }}
        >
          {post.name[0]}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 13 }}>{post.name}</Typography>
          <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>{post.time}</Typography>
        </Box>
        <Typography sx={{ color: 'text.secondary', fontSize: 20, cursor: 'pointer', lineHeight: 1 }}>
          ···
        </Typography>
      </Box>

      {/* ── Body text ── */}
      <Typography sx={{ fontSize: 13, color: 'text.secondary', lineHeight: 1.6, mb: 1.25 }}>
        {post.text}
      </Typography>

      {/* ── Runner image (first post only) ── */}
      {post.hasImage && <RunnerImage />}

      <Divider sx={{ opacity: 0.12, mb: 1 }} />

      {/* ── Footer ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <IconButton size="small" sx={{ color: 'text.secondary', gap: 0.3, px: 0.5 }}>
          <FavoriteBorderIcon sx={{ fontSize: 16 }} />
          <Typography sx={{ fontSize: 11 }}>{fmt(post.likes)}</Typography>
        </IconButton>

        <IconButton size="small" sx={{ color: 'text.secondary', gap: 0.3, px: 0.5 }}>
          <ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />
          <Typography sx={{ fontSize: 11 }}>{post.comments}</Typography>
        </IconButton>

        <IconButton size="small" sx={{ color: 'text.secondary', px: 0.5 }}>
          <ShareIcon sx={{ fontSize: 16 }} />
        </IconButton>

        {post.isPro && (
          <Chip
            icon={<VerifiedIcon sx={{ fontSize: '13px !important', color: '#4caf82 !important' }} />}
            label="PRO ATHLETE"
            size="small"
            sx={{
              ml: 'auto',
              bgcolor: '#1e3a2a',
              color: '#4caf82',
              fontSize: 9,
              fontWeight: 700,
              height: 22,
              borderRadius: '20px',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        )}
      </Box>
    </Box>
  );
}
