import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './i18n/config';
import App from './App.jsx';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProviderCustom } from './context/ThemeContext';
import { ConfirmDialogProvider } from './context/ConfirmDialogContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProviderCustom>
        <LanguageProvider>
          <ConfirmDialogProvider>
            <App />
          </ConfirmDialogProvider>
        </LanguageProvider>
      </ThemeProviderCustom>
    </BrowserRouter>
  </StrictMode>,
);