import { useState, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, ArrowUpRight, X, Info } from 'lucide-react';
import { Button } from './ui/button';
import { EXIT_PAGE_NAME, leaveNow } from '../../lib/emergencyExit';
import { LinkedText } from './ExternalLink';
import { FindLineLink } from './FindLineLink';

interface EmergencyExitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLeaving?: () => void;
}

// Earthy emergency exit color - brown-orange-red
const EMERGENCY_COLOR = '#89452D'; // Earthy terracotta/rust color

// Nienna's Chromatic Sigil - The palette of mercy, compassion, and empathy
const NIENNA_PRIMARY = '#6A5ACD'; // Slate Blue - Compassionate depth

function EmergencyExitModal({ isOpen, onClose, onLeaving }: EmergencyExitModalProps) {

  // Handle Escape key and prevent body scroll when modal is open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    
    // Prevent background scrolling
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  const handleProceed = () => leaveNow(onLeaving);

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
      {/* Dark overlay */}
      <div 
        aria-hidden="true"
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal box */}
      <div 
        className="relative z-10 bg-background-elevated border-2 rounded-2xl shadow-2xl max-w-md w-full my-auto overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        style={{
          borderColor: NIENNA_PRIMARY,
          maxHeight: 'calc(100vh - 2rem)'
        }}
      >
        {/* Scrollable content wrapper */}
        <div className="overflow-y-auto scroll-smooth p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 flex-1">
                <div className="relative flex-shrink-0">
                  <AlertTriangle className="size-5 sm:size-6" style={{ color: '#CC0000' }} />
                  <ArrowUpRight className="size-3 absolute -top-1 -right-1" style={{ color: '#FFDB58' }} />
                </div>
                <h2 className="text-base sm:text-lg" style={{ color: NIENNA_PRIMARY }}>
                  Emergency Exit
                </h2>
              </div>
              <button
                onClick={onClose}
                className="flex-shrink-0 p-1 hover:bg-muted rounded-full transition-colors"
                aria-label="Close dialog"
              >
                <X className="size-4 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
          </div>

          {/* Body text */}
          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            This action will <strong className="text-foreground">instantly close the application</strong> and replace this page with {EXIT_PAGE_NAME}. The address of that page does not mention Nenya.
          </p>
          
          <div 
            className="rounded-lg p-3 sm:p-4 space-y-2 border-2"
            style={{
              background: `${NIENNA_PRIMARY}08`,
              borderColor: `${NIENNA_PRIMARY}40`
            }}
          >
            <p className="text-foreground text-xs sm:text-sm">
              <strong>What happens:</strong>
            </p>
            <p className="text-xs leading-relaxed">
              Your session is purged, anything Nenya saved on this device is erased, and you are redirected instantly.
              Nothing is kept for you to come back to, so if you want a copy of a coach conversation, download it
              before you leave.
            </p>
          </div>

          </div>

          {/* Emergency Contact Information */}
          <div 
            className="rounded-lg p-3 sm:p-4 space-y-3 border-2"
            style={{
              background: '#CC000008',
              borderColor: '#CC000030'
            }}
          >
            <p className="text-foreground text-xs sm:text-sm">
              <strong>Crisis Support Resources:</strong>
            </p>
            <div className="space-y-2 text-xs">
              <div>
                <strong className="text-foreground">988 Suicide & Crisis Lifeline:</strong>
                <div className="text-muted-foreground">Call or text 988 (US)</div>
              </div>
              <div>
                <strong className="text-foreground">9-8-8 Suicide Crisis Helpline:</strong>
                <div className="text-muted-foreground">Call or text 9-8-8 (Canada)</div>
              </div>
              <div>
                <strong className="text-foreground">Kids Help Phone:</strong>
                <div className="text-muted-foreground">Call 1-800-668-6868 or text CONNECT to 686868 (Canada)</div>
              </div>
              <div>
                <strong className="text-foreground">Crisis Text Line:</strong>
                <div className="text-muted-foreground">Text HOME to 741741 (US)</div>
              </div>
              <div>
                <strong className="text-foreground">National Domestic Violence Hotline:</strong>
                <div className="text-muted-foreground">Call 1-800-799-7233 (US)</div>
              </div>
              <div>
                <strong className="text-foreground">National Alliance for Eating Disorders:</strong>
                <div className="text-muted-foreground">Call 1-866-662-1235 (US), weekdays 9 am to 7 pm Eastern. It is not a crisis line.</div>
              </div>
              <div>
                <strong className="text-foreground">Other countries:</strong>
                <div className="text-muted-foreground"><LinkedText text="findahelpline.com or iasp.info/crisis-centres-helplines" className="underline underline-offset-4 hover:text-foreground" /></div>
              </div>
              <FindLineLink className="text-muted-foreground" />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-3 pt-4">
            <Button
              onClick={handleProceed}
              className="w-full font-semibold hover:opacity-90"
              style={{
                background: '#CC0000',
                color: '#FFFFFF',
                borderColor: '#CC0000'
              }}
              size="lg"
            >
              <ArrowUpRight className="size-4 mr-2" />
              EMERGENCY EXIT NOW
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full"
              size="lg"
            >
              Cancel / Return to Reflection
            </Button>
          </div>

        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

interface EmergencyExitButtonProps {
  variant?: 'header' | 'footer';
  className?: string;
  onEmergencyExit?: () => void;
  /** Set on a page header's own Exit: the place the pinned one covers while it shows (EmergencyExitDock). */
  home?: 'desktop' | 'mobile';
}

// The narrow header's Exit (GlobalNavigation.tsx), also worn by the pinned one when it covers that place. On narrow phones the words may take two lines
// (and the arrow makes way), so the header and its information button fit.
export const MOBILE_HEADER_EXIT_CLASS = 'text-xs px-1.5 sm:px-2 py-1 max-[439px]:max-w-[6.5rem] max-[439px]:whitespace-normal max-[439px]:text-left max-[439px]:leading-tight max-[439px]:has-[>svg]:px-2 max-[399px]:[&_svg]:hidden';

/** The size of the header's round buttons: the information button here, and the logo across the header (HeaderLogo.tsx), so the two always match. */
export const HEADER_ROUND_SIZE = 'size-8 min-[400px]:size-11';

export function EmergencyExitButton({ 
  variant = 'header', 
  className = '',
  onEmergencyExit,
  home
}: EmergencyExitButtonProps) {
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  const isHeader = variant === 'header';

  const handleEmergencyExit = () => leaveNow(onEmergencyExit);

  return (
    <div className="flex items-center gap-1.5" data-exit-home={home}>
      <Button
        onClick={handleEmergencyExit}
        className={`
          ${isHeader ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}
          font-semibold rounded-full
          border shadow-sm hover:shadow-md
          transition-all duration-200
          ${className}
        `}
        style={{
          background: EMERGENCY_COLOR,
          color: '#FFFFFF', // white on the terracotta: at least 7:1 (WCAG AAA)
          borderColor: EMERGENCY_COLOR
        }}
        aria-label={`Emergency exit - Instant redirect to ${EXIT_PAGE_NAME}`}
      >
        <ArrowUpRight className={`${isHeader ? 'size-3' : 'size-4'} mr-1.5`} />
        Emergency Exit
      </Button>

      <Button
        onClick={() => setInfoModalOpen(true)}
        className={`
          ${isHeader ? `p-1 ${HEADER_ROUND_SIZE}` : 'p-1.5 size-11'}
          rounded-full
          border shadow-sm hover:shadow-md
          transition-all duration-200
        `}
        style={{
          background: EMERGENCY_COLOR,
          color: '#FFFFFF', // white on the terracotta: at least 7:1 (WCAG AAA)
          borderColor: EMERGENCY_COLOR
        }}
        aria-label="Emergency exit information"
      >
        <Info className={`${isHeader ? 'size-3' : 'size-4'}`} />
      </Button>

      <EmergencyExitModal 
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        onLeaving={onEmergencyExit}
      />
    </div>
  );
}

// A copy of the Exit button pinned above every overlay. The header's own button is out of reach while the loading screen, the first-visit panel
// (rhythm choice and terms), the tour offer or the tour is up, so the page shows this one in those moments. It comes first in the page so that keyboard
// and screen-reader users meet it first. It lies exactly over the header's own Exit, which is hidden meanwhile, so only one is ever seen; where the
// page shows no header Exit it sits in the top corner.
type Place = { top: number; left: number; home: string };

/** Where the page's header Exit is while the pinned one is up (hiding it meanwhile), or null where none is laid out. */
function useHeaderExitPlace(active: boolean): Place | null {
  const [place, setPlace] = useState<Place | null>(null);
  useLayoutEffect(() => {
    if (!active) {
      setPlace(null);
      return;
    }
    const hidden = new Set<HTMLElement>();
    const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(() => look()) : null;
    function look() {
      let found: Place | null = null;
      document.querySelectorAll<HTMLElement>('[data-exit-home]').forEach((el) => {
        if (!hidden.has(el)) {
          hidden.add(el);
          sizes?.observe(el.closest('nav') ?? el);
        }
        el.style.visibility = 'hidden';
        const r = el.getBoundingClientRect();
        if (r.width > 0) found = { top: r.top, left: r.left, home: el.dataset.exitHome ?? '' };
      });
      const next = found as Place | null;
      setPlace((was) => (was && next && was.top === next.top && was.left === next.left && was.home === next.home ? was : next));
    }
    look();
    // The header can appear or move later: a window or text size change, a second row on a narrow screen, fonts arriving.
    window.addEventListener('resize', look);
    const added = new MutationObserver(look);
    added.observe(document.body, { childList: true, subtree: true });
    void document.fonts?.ready.then(() => { if (hidden.size) look(); });
    return () => {
      window.removeEventListener('resize', look);
      added.disconnect();
      sizes?.disconnect();
      hidden.forEach((el) => { el.style.visibility = ''; });
      hidden.clear();
    };
  }, [active]);
  return place;
}

/** `phoneHidden`: on a phone the screen holds its own Exit (PanelExit), so the pinned one is not drawn there. */
export function EmergencyExitDock({ show, onEmergencyExit, phoneHidden = false }: { show: boolean; onEmergencyExit?: () => void; phoneHidden?: boolean }) {
  const place = useHeaderExitPlace(show);
  if (!show) return null;
  return (
    <div
      className={`fixed z-[300] ${place ? '' : 'right-2'} ${phoneHidden ? 'max-sm:hidden' : ''}`}
      style={place ? { top: place.top, left: place.left } : { top: 'calc(0.5rem + env(safe-area-inset-top))' }}
      role="region"
      aria-label="Emergency exit"
    >
      <EmergencyExitButton variant="header" className={place?.home === 'mobile' ? MOBILE_HEADER_EXIT_CLASS : ''} onEmergencyExit={onEmergencyExit} />
    </div>
  );
}

/** The Exit inside the first agreement screen, for phones, where the pinned one would cover the heading (owner, 2026-11-27). */
export function PanelExit({ onEmergencyExit, className = '' }: { onEmergencyExit?: () => void; className?: string }) {
  return (
    <div className={`flex shrink-0 justify-center sm:hidden ${className}`} role="region" aria-label="Emergency exit">
      <EmergencyExitButton variant="footer" className="min-h-11" onEmergencyExit={onEmergencyExit} />
    </div>
  );
}
