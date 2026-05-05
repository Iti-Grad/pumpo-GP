import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { TextField, InputAdornment, IconButton, Typography, Box, Link } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useLanguage } from '../../context/LanguageContext';

export default function PasswordField({ name, control, error, label, showForgot }) {
  const [show, setShow] = useState(false);
  const { t } = useLanguage();

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
          {label}
        </Typography>
        {showForgot && (
          <Link href="#" sx={{ color: 'primary.main', fontSize: '0.75rem', textDecoration: 'none' }}>
            {t('buttons.forgot_password')}
          </Link>
        )}
      </Box>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            type={show ? 'text' : 'password'}
            placeholder={t('placeholders.password')}
            error={!!error}
            helperText={error?.message}
            sx={{ mt: 0.5, mb: 2 }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShow(!show)} edge="end">
                      {show
                        ? <VisibilityIcon sx={{ color: 'text.secondary' }} />
                        : <VisibilityOffIcon sx={{ color: 'text.secondary' }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
      />
    </>
  );
}