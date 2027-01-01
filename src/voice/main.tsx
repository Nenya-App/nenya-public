import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../app/components/ThemeProvider';
import VoicePage from './VoicePage';
import '../styles/index.css';
import { guardBackAfterExit } from '../lib/emergencyExit';

guardBackAfterExit();

createRoot(document.getElementById('root')!).render(
  <ThemeProvider defaultTheme="dark">
    <VoicePage />
  </ThemeProvider>
);
