export const getToastConfig = (isDark) => ({
  position: 'top-left',
  toastOptions: {
    success: {
      duration: 3000,
      style: {
        background: isDark ? '#1A1A1A' : '#FFFFFF',
        color: isDark ? '#fff' : '#111111',
        border: `1px solid ${isDark ? '#C6F135' : '#0e8049'}`,
        borderRadius: '8px',
        fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
        fontWeight: 600,
        letterSpacing: '0.5px',
        boxShadow: isDark ? 'none' : '0 4px 20px rgba(0,0,0,0.1)',
      },
      iconTheme: {
        primary: isDark ? '#C6F135' : '#0e8049',
        secondary: isDark ? '#000' : '#fff',
      },
    },
    error: {
      duration: 4000,
      style: {
        background: isDark ? '#1A1A1A' : '#FFFFFF',
        color: isDark ? '#fff' : '#111111',
        border: '1px solid #ef4444',
        borderRadius: '8px',
        fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
        fontWeight: 600,
        letterSpacing: '0.5px',
        boxShadow: isDark ? 'none' : '0 4px 20px rgba(0,0,0,0.1)',
      },
      iconTheme: {
        primary: '#ef4444',
        secondary: '#fff',
      },
    },
    loading: {
      style: {
        background: isDark ? '#1A1A1A' : '#FFFFFF',
        color: isDark ? '#fff' : '#111111',
        border: `1px solid ${isDark ? '#888888' : '#CCCCCC'}`,
        borderRadius: '8px',
        fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
        fontWeight: 600,
        letterSpacing: '0.5px',
        boxShadow: isDark ? 'none' : '0 4px 20px rgba(0,0,0,0.1)',
      },
      iconTheme: {
        primary: isDark ? '#C6F135' : '#0e8049',
        secondary: isDark ? '#888' : '#ccc',
      },
    },
  },
});
