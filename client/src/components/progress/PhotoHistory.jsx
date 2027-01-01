import { useState } from 'react';
import { Box, ButtonBase, Dialog, Typography, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { dayOf, formatDay } from '../../utils/dateRange';
import RecordList from './RecordList';
import { toggleSx } from './toggleSx';

const SIDES = ['front', 'side', 'back'];

/** The same side of every photo set next to each other, newest first, so the change is easy to see. */
export default function PhotoHistory({ clientId, range }) {
  const { t, lang } = useLanguage();
  const [side, setSide] = useState('front');
  const [opened, setOpened] = useState(null);
  const captionOf = (photo) => `${t(`progress.${side}`)} · ${formatDay(dayOf(photo.date), lang)}`;

  return (
    <>
      <RecordList
        title={t('progress.photos')} path="/progress" clientId={clientId} range={range} limit={8} emptyText={t('progress.no_photos')}
        action={(
          <ToggleButtonGroup exclusive size="small" value={side} onChange={(_, next) => next && setSide(next)} sx={toggleSx}>
            {SIDES.map((name) => <ToggleButton key={name} value={name}>{t(`progress.${name}`)}</ToggleButton>)}
          </ToggleButtonGroup>
        )}
      >
        {(photos) => (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 1.5 }}>
            {photos.map((photo) => {
              const link = photo[`${side}Image`];
              return (
                <Box key={photo._id}>
                  {link ? (
                    <ButtonBase onClick={() => setOpened({ link, caption: captionOf(photo) })} sx={{ width: '100%', borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                      <Box component="img" src={link} alt={captionOf(photo)} loading="lazy" sx={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', display: 'block' }} />
                    </ButtonBase>
                  ) : (
                    <Box sx={{ aspectRatio: '3 / 4', borderRadius: 2, border: '1px dashed', borderColor: 'divider', display: 'grid', placeItems: 'center', p: 1, textAlign: 'center', color: 'text.secondary', fontSize: '0.75rem' }}>{t('progress.photo_unavailable')}</Box>
                  )}
                  <Typography sx={{ mt: 0.6, fontSize: '0.75rem', textAlign: 'center', color: 'text.secondary' }}>{formatDay(dayOf(photo.date), lang)}</Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </RecordList>
      <Dialog open={Boolean(opened)} onClose={() => setOpened(null)} maxWidth="md">
        {opened && <Box component="img" src={opened.link} alt={opened.caption} onClick={() => setOpened(null)} sx={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain' }} />}
      </Dialog>
    </>
  );
}
