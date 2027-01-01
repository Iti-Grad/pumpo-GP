import { useState } from 'react';
import { Box, Button, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { formatDay, PRESETS, rangeProblem, today } from '../../utils/dateRange';
import { toggleSx } from './toggleSx';

/** Four fixed periods, or any two days. Used with useDateRange. */
export default function DateRangeFilter({ range, onChange }) {
  const { t, lang } = useLanguage();
  const [draft, setDraft] = useState(null); // the two days while they are being chosen
  const isCustom = draft !== null || range.preset === 'custom';
  const days = draft ?? range;
  const problem = rangeProblem(days.from, days.to);

  const choose = (_, preset) => {
    if (!preset) return; // the chosen button was clicked again
    if (preset === 'custom') return setDraft({ from: range.from, to: range.to });
    setDraft(null);
    onChange({ range: preset });
  };
  const apply = (event) => {
    event.preventDefault();
    if (problem) return;
    onChange({ from: days.from, to: days.to });
    setDraft(null);
  };
  const dayField = (name) => (
    <TextField
      type="date" size="small" label={t(`progress.${name}`)} value={days[name]} sx={{ width: 160, '& input': { colorScheme: (theme) => theme.palette.mode } }}
      onChange={(event) => setDraft({ from: days.from, to: days.to, [name]: event.target.value })}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today() } }}
    />
  );

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
        <ToggleButtonGroup
          exclusive size="small" value={isCustom ? 'custom' : range.preset} onChange={choose} aria-label={t('progress.period')}
          sx={toggleSx}
        >
          {[...PRESETS, 'custom'].map((preset) => <ToggleButton key={preset} value={preset}>{t(`progress.range_${preset}`)}</ToggleButton>)}
        </ToggleButtonGroup>
        {isCustom && (
          <Box component="form" onSubmit={apply} sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            {dayField('from')}
            {dayField('to')}
            <Button type="submit" variant="contained" disabled={!draft || Boolean(problem)} sx={{ py: 0.9, px: 2, fontSize: '0.75rem', letterSpacing: 0 }}>{t('progress.apply')}</Button>
          </Box>
        )}
      </Box>
      <Typography role="status" sx={{ mt: 1, fontSize: '0.78rem', color: draft && problem ? 'error.main' : 'text.secondary' }}>
        {draft && problem
          ? t(`progress.problem_${problem}`)
          : t('progress.showing', { from: formatDay(range.from, lang), to: formatDay(range.to, lang) })}
      </Typography>
    </Box>
  );
}
