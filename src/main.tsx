import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { adoptOldPath } from './router';
import './styles.css';
import './pages.css';

adoptOldPath();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
