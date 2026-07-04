import { useState } from 'react';
import { Box, Chip, InputBase, Typography } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

export default function ChipInput({ label, value = [], onChange, placeholder, accent, isDark, isRTL }) {
  const [input, setInput] = useState('');

  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
      e.preventDefault();
      const trimmed = input.trim().replace(/,$/, '');
      if (trimmed && !value.includes(trimmed)) onChange([...value, trimmed]);
      setInput('');
    }
    if (e.key === 'Backspace' && !input && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const handleDelete = (chip) => onChange(value.filter((v) => v !== chip));

  return (
    <Box>
      <Typography sx={{ fontSize: '0.62rem', fontWeight: 800, color: 'text.disabled', fontFamily: FONT, letterSpacing: 1.5, textTransform: 'uppercase', mb: 0.8 }}>
        {label}
      </Typography>

      <Box
        sx={{
          display: 'flex', flexWrap: 'wrap', gap: 0.8, p: 1.2,
          border: '1px solid', borderColor: 'divider', borderRadius: 2,
          bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
          minHeight: 46, alignItems: 'center',
          flexDirection: isRTL ? 'row-reverse' : 'row',
          transition: 'border-color 0.15s',
          '&:focus-within': { borderColor: accent },
        }}
      >
        {value.map((chip) => (
          <Chip
            key={chip}
            label={chip}
            onDelete={() => handleDelete(chip)}
            size="small"
            sx={{
              height: 22, fontSize: '0.62rem', fontWeight: 700, fontFamily: FONT,
              bgcolor: `${accent}15`, color: accent, borderRadius: 1,
              '& .MuiChip-deleteIcon': { color: accent, fontSize: 13, opacity: 0.6, '&:hover': { opacity: 1 } },
            }}
          />
        ))}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1, minWidth: 120 }}>
          <AddIcon sx={{ fontSize: 13, color: 'text.disabled', flexShrink: 0 }} />
          <InputBase
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            sx={{ fontSize: '0.75rem', fontFamily: FONT, flex: 1, direction: isRTL ? 'rtl' : 'ltr' }}
          />
        </Box>
      </Box>
      <Typography sx={{ fontSize: '0.58rem', color: 'text.disabled', fontFamily: FONT, mt: 0.5 }}>
        Press Enter to add
      </Typography>
    </Box>
  );
}
