import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-expect-error -- App.jsx is plain JSX per spec
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
