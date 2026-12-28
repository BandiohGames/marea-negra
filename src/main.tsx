import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import { ProveedorIdioma } from './i18n/idioma';
import { despertar } from './lib/api';

despertar();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProveedorIdioma>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ProveedorIdioma>
  </StrictMode>,
);
