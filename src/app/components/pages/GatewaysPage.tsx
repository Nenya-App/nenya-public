import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ArrowLeft, Eye, Music, Hand, Droplet, Zap, Lightbulb, Check, TreePine, BookOpen } from 'lucide-react';
import { Gateway } from '../../App';
import { AppFooter } from '../AppFooter';
import { ContinueSavedLink } from '../SaveReflection';
import { GATEWAY_ROUTES } from '../../../lib/gatewaySummaries';

import { L, sixthLensName } from '../../../lib/vocabulary';
import { activeLenses, type LensId } from '../../../lib/lensState';
interface GatewaysPageProps {
  onGatewaysSelected: (gateways: Gateway[]) => void;
  onBack: () => void;
}

export const gatewayCards = [
  {
    id: 'sight' as Gateway,
    name: 'Sight',
    icon: Eye,
    description: 'Explore through visual perception',
    tagline: 'What colors speak to your soul?',
  },
  {
    id: 'sound' as Gateway,
    name: 'Sound',
    icon: Music,
    description: 'Journey through auditory awareness',
    tagline: 'What rhythm moves within you?',
  },
  {
    id: 'touch' as Gateway,
    name: 'Touch',
    icon: Hand,
    description: 'Connect through physical sensation',
    tagline: 'What textures ground your being?',
  },
  {
    id: 'essence' as Gateway,
    name: 'Essence',
    icon: Droplet,
    description: 'Sense through scent and taste',
    tagline: 'What aromas awaken your memory?',
  },
  {
    id: 'movement' as Gateway,
    name: 'Movement',
    icon: Zap,
    description: 'Feel through kinesthetic awareness',
    tagline: 'How does your body want to move?',
  },
  {
    id: 'insight' as Gateway,
    name: sixthLensName(),
    icon: Lightbulb,
    description: 'Understand through inner knowing',
    tagline: 'What wisdom emerges from within?',
  },
  // The seventh and eighth lenses exist only in the tray, and only where their switches are on (src/lib/lensState.ts). The older choose-several flow below never lists them.
  {
    id: 'nature' as Gateway,
    name: 'Nature',
    icon: TreePine,
    description: 'Describe it through the natural world',
    tagline: 'What in nature is it like?',
  },
  {
    id: 'story' as Gateway,
    name: 'Story',
    icon: BookOpen,
    description: 'Tell it as a moment in a story',
    tagline: 'What is the moment, and how does it end?',
  },
];

/** The lens cards the tray shows: the lenses a visitor can open now (the seventh and eighth only where their switches are on). */
export const trayLensCards = () => gatewayCards.filter((c) => activeLenses().includes(c.id as LensId));

export default function GatewaysPage({ onGatewaysSelected, onBack }: GatewaysPageProps) {
  const [selectedGateways, setSelectedGateways] = useState<Gateway[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Firefox can reapply a saved scroll position to this container after a
  // hard refresh; keep forcing the top while the page settles.
  useEffect(() => {
    const toTop = () => scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    toTop();
    const timers = [100, 400, 1000].map((ms) => setTimeout(toTop, ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  const toggleGateway = (gatewayId: Gateway) => {
    if (selectedGateways.includes(gatewayId)) {
      setSelectedGateways(selectedGateways.filter(g => g !== gatewayId));
    } else {
      setSelectedGateways([...selectedGateways, gatewayId]);
    }
  };

  const handleContinue = () => {
    if (selectedGateways.length > 0) {
      onGatewaysSelected(selectedGateways);
    }
  };

  return (
    <div ref={scrollRef} className="size-full flex flex-col overflow-auto scroll-container">
      {/* Header -- matches every gateway sub-page's back-button placement,
          which this screen previously lacked entirely. */}
      <div className="border-b border-border px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <div className="w-20" />
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center px-4 sm:px-6 py-8 md:py-12">
        {/* Gateway Selection Section */}
        <div className="w-full max-w-5xl space-y-6 flex-shrink-0">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <h1 className="text-2xl md:text-3xl lg:text-4xl">Which Sense Calls to You Today?</h1>
            <p className="text-sm md:text-base italic text-nenya-gold-text dark:text-nenya-accent-warm">A mirror for your inner world</p>
            <p className="text-base md:text-lg text-muted-foreground">
              Choose <span className="text-foreground">one or more {L('gateways')}</span> to begin your reflection. You can select and complete them in <span className="text-foreground">any order you wish</span>.
            </p>
          </div>

          {/* Gateway Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gatewayCards.filter((g) => g.id !== 'nature' && g.id !== 'story').map((gateway) => {
              const Icon = gateway.icon;
              const isSelected = selectedGateways.includes(gateway.id);
              
              return (
                <Card
                  key={gateway.id}
                  className={`p-4 sm:p-6 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl relative ${
                    isSelected
                      ? 'border-nenya-accent-warm bg-nenya-accent-warm/10 shadow-lg'
                      : 'border-border hover:border-nenya-accent-warm/50'
                  }`}
                  onClick={() => toggleGateway(gateway.id)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${gateway.name} ${L('gateway')}: ${gateway.description}. ${isSelected ? 'Selected' : 'Not selected'}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleGateway(gateway.id);
                    }
                  }}
                >
                  <div className="space-y-4">
                    {/* Icon and Selection Indicator */}
                    <div className="flex items-center justify-between">
                      <div className={`p-3 rounded-full ${
                        isSelected 
                          ? 'bg-nenya-accent-warm text-primary-foreground' 
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        <Icon className="size-6" />
                      </div>
                      {isSelected && (
                        <div className="bg-nenya-accent-warm text-primary-foreground rounded-full p-1">
                          <Check className="size-4" />
                        </div>
                      )}
                    </div>

                    {/* Text Content */}
                    <div className="space-y-2">
                      <h3 className="text-xl">{gateway.name}</h3>
                      <p className="text-sm text-muted-foreground">{gateway.description}</p>
                      <p className="text-sm italic text-nenya-gold-text dark:text-nenya-accent-warm">{gateway.tagline}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Continue Button */}
          {selectedGateways.length > 0 && (
            <div className="flex justify-center pt-6">
              <Button 
                size="lg"
                onClick={handleContinue}
                className="gap-2 text-lg px-8 py-6 bg-nenya-accent-warm hover:bg-nenya-gold-light text-primary-foreground"
              >
                Begin Journey
                {selectedGateways.length > 1 && ` (${selectedGateways.length} ${L('gateways')})`}
              </Button>
            </div>
          )}
          
          {/* Returning to a saved reflection (VITE_SAVE_REFLECTION=on). Always shown when on, so it never tells anyone that something is saved. */}
          <div className="flex justify-center pt-4">
            <ContinueSavedLink />
          </div>

          {/* Footer: how open the route is, and where privacy actually comes from */}
          <div className="mt-12 pt-8 border-t border-border max-w-3xl mx-auto">
            <div className="space-y-3 text-center">
              <p className="text-base md:text-lg text-foreground">No two visits need look alike.</p>
              <p className="text-sm md:text-base text-muted-foreground">
                Visit one {L('gateway')} or all six, in any order: that alone makes {GATEWAY_ROUTES.toLocaleString('en-US')} possible routes, before any
                choice inside them. Every step is optional, and what you choose stays on your device.
              </p>
            </div>
          </div>
        </div>
      </div>

      <AppFooter />
    </div>
  );
}