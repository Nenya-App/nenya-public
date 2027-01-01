import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../app/components/ThemeProvider';
import CoachPage from './CoachPage';
import { VoiceReturn, returnedSession } from './VoiceReturn';
import { VoiceRefund, isRefundVisit } from './VoiceRefund';
import { MotionProvider, preloadMotion } from '../app/components/MotionProvider';
import '../styles/index.css';
import { guardBackAfterExit } from '../lib/emergencyExit';

// After an emergency exit, Back must not bring this page back.
guardBackAfterExit();

preloadMotion();
// Back from paying for the voice, in a tab of its own: show the code and nothing else.
const paid = import.meta.env.VITE_VOICE_SALES === 'on' ? returnedSession(window.location.hash) : null;
const refunding = import.meta.env.VITE_VOICE_SALES === 'on' && isRefundVisit(window.location.hash);
createRoot(document.getElementById('root')!).render(
  <MotionProvider>
    <ThemeProvider defaultTheme="dark">
      {paid ? <VoiceReturn session={paid} /> : refunding ? <VoiceRefund /> : <CoachPage />}
    </ThemeProvider>
  </MotionProvider>
);
