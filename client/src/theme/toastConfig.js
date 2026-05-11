export const toastConfig = {
  position: 'top-left',
  toastOptions: {
    success: {
      duration: 3000,
      style: {
        background: '#1A1A1A',
        color: '#fff',
        border: '1px solid #C6F135',
        borderRadius: '8px',
        fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
        fontWeight: 600,
        letterSpacing: '0.5px',
      },
      iconTheme: {
        primary: '#C6F135',
        secondary: '#000',
      },
    },
    error: {
      duration: 4000,
      style: {
        background: '#1A1A1A',
        color: '#fff',
        border: '1px solid #ef4444',
        borderRadius: '8px',
        fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
        fontWeight: 600,
        letterSpacing: '0.5px',
      },
      iconTheme: {
        primary: '#ef4444',
        secondary: '#fff',
      },
    },
    loading: {
      style: {
        background: '#1A1A1A',
        color: '#fff',
        border: '1px solid #888888',
        borderRadius: '8px',
        fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
        fontWeight: 600,
        letterSpacing: '0.5px',
      },
      iconTheme: {
        primary: '#C6F135',
        secondary: '#888',
      },
    },
  },
};