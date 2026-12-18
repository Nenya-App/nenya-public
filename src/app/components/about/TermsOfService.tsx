import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { ReturnToTop } from '../ReturnToTop';
import { AppFooter } from '../AppFooter';
import { LegalDocumentBody } from '../LegalDocumentBody';
import { DownloadLegalPdfButton } from '../DownloadLegalPdfButton';
import { TextSizeControl } from '../TextSizeControl';
import { useTextSize } from '../../../lib/deviceMemory';
import { LARGE_TEXT_ABOVE } from '../../../lib/textSize';
import { LEGAL_EFFECTIVE_DATE } from '../../../lib/legalDocument';

interface TermsOfServiceProps {
  onBack: () => void;
}

export default function TermsOfService({ onBack }: TermsOfServiceProps) {
  const [textSize, setTextSize] = useTextSize();
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div ref={scrollContainerRef} className="size-full overflow-auto scroll-container bg-background">
      {/* Header */}
      {/* Stays in view while reading, except at large text or on a very short screen, where it would cover too much of the Terms. */}
      <div className={`flex items-center gap-4 border-b border-border px-[min(1.5rem,5vw)] py-4 bg-background ${textSize > LARGE_TEXT_ABOVE ? '' : 'sticky top-0 z-10 [@media(max-height:500px)]:static'}`}>
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="shrink-0"
          aria-label="Back"
        >
          <ArrowLeft className="size-5" />
        </Button>
        <h1 className="min-w-0 break-words">Terms of Use & Privacy Policy</h1>
      </div>

      {/* Content */}
      <div className="w-full">
        <div className="mx-auto max-w-3xl break-words px-[min(1.5rem,5vw)] py-8">
          <section>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2>Nenya Terms of Use & Privacy Policy</h2>
              <DownloadLegalPdfButton />
            </div>
            <p className="mb-4 text-sm text-muted-foreground">Effective {LEGAL_EFFECTIVE_DATE}</p>
            <TextSizeControl size={textSize} onChange={setTextSize} className="mb-6" />
            <LegalDocumentBody />
          </section>

          <ReturnToTop onClick={scrollToTop} />
        </div>
      </div>

      <AppFooter />
    </div>
  );
}