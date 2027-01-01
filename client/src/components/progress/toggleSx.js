/** Separate buttons instead of joined ones, which lose an edge when the page reads from right to left. */
export const toggleSx = {
  flexWrap: 'wrap', gap: 0.7,
  '& .MuiToggleButton-root': {
    px: 1.6, py: 0.6, m: 0, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 0, textTransform: 'none',
    border: '1px solid', borderColor: 'divider', borderRadius: '8px',
  },
};
