import { Button } from '../ui/button';
import { ArrowLeft, ArrowRight, Edit2, Eye, Music, Hand, Sparkles, Zap, Brain, TreePine, BookOpen, Download, User, FileText, ExternalLink } from 'lucide-react';
import PanelLogo from '../PanelLogo';
import { Gateway, GatewayData } from '../../App';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { BodyMapData } from '../BodyMapAvatar';
import { AppFooter } from '../AppFooter';
import { SaveReflectionLink } from '../SaveReflection';
import { SubmitSensoryReportForm } from '../SubmitSensoryReportForm';
import { formatBodyMapLines, formatGatewayData, gatewayTitles, isBodyMapUsed } from '../../../lib/reportText';
import { buildTextReport, downloadPdfReport, downloadTextReport } from '../../../lib/reportDownload';
import { currentBreathingChoiceLines, useBreathingChoiceLines } from '../../../lib/breathingChoices';
import { bodyMapAltFor, DRAWING_ALT_PRESENT, DRAWING_ALT_WISH } from '../../../lib/altText';

import { L } from '../../../lib/vocabulary';
interface GatewayReviewPageProps {
  gatewayData: GatewayData[];
  selectedGateways: Gateway[];
  onContinue: () => void;
  onEditGateway: (gateway: Gateway) => void;
  onBack: () => void;
  bodyMapData: BodyMapData;
  /** "Sign Our Guestbook", where the guestbook is on (VITE_GUESTBOOK). */
  onGuestbook?: () => void;
  /** Tray mode: "Examined, not included: …", the one line about lenses opened but not added. */
  examinedLine?: string;
}

const gatewayIcons = {
  sight: Eye,
  sound: Music,
  touch: Hand,
  essence: Sparkles,
  movement: Zap,
  insight: Brain,
  nature: TreePine,
  story: BookOpen,
};

export default function GatewayReviewPage({
  gatewayData,
  selectedGateways,
  onContinue,
  onEditGateway,
  onBack,
  bodyMapData,
  onGuestbook,
  examinedLine,
}: GatewayReviewPageProps) {
  const bodyMapUsed = isBodyMapUsed(bodyMapData);

  // One function makes the file, here and on the coach screens (src/lib/reportDownload.ts).
  const report = { gatewayData, bodyMap: bodyMapData, examinedLine };
  // Breathing and look choices go into the person's own downloads only, never into what can be sent from this page.
  const hasChoices = useBreathingChoiceLines().length > 0;
  const withChoices = () => ({ ...report, choices: currentBreathingChoiceLines() });

  return (
    <div className="size-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
            <ArrowLeft className="size-4" />
            Back
          </Button>

          <div className="flex items-center gap-3">
            <PanelLogo size={32} />
            <div className="text-center">
              <h1 className="text-xl">{L('Gateway')} Review</h1>
              <p className="text-sm text-muted-foreground">
                Review and adjust your sensory pathways
              </p>
            </div>
          </div>

          <div className="w-20" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto scroll-container">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6 sm:space-y-8">
          {/* Introduction */}
          <div className="text-center space-y-4">
            <h2 className="text-2xl md:text-3xl">
              Your {selectedGateways.length} {selectedGateways.length === 1 ? L('Gateway') : L('Gateways')}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              You can review and modify any of your {L('gateway')} selections before continuing. 
              These sensory pathways will guide your conversation and help create your unique space for reflection.
            </p>
            
            {/* Download Report Info */}
            <div className="bg-muted/30 border border-border rounded-lg p-4 max-w-2xl mx-auto shadow-[0_0_15px_rgba(218,198,130,0.3)] dark:shadow-[0_0_20px_rgba(218,198,130,0.25)]">
              <p className="text-sm text-muted-foreground mb-3">
                <span className="text-foreground bg-nenya-gold/20 px-1.5 py-0.5 rounded">Your data, your choice:</span> You can download this sensory reflection to use with a therapist, spiritual counselor, or trusted guide. Our goal is to create helpful tools for your self-reflection — not to demand you use AI or share more data than you wish to share.
              </p>
              <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                <Button
                  variant="default"
                  onClick={() => void downloadPdfReport(withChoices())}
                  className="gap-2 shadow-[0_0_10px_rgba(218,198,130,0.3)] dark:shadow-[0_0_12px_rgba(218,198,130,0.25)]"
                >
                  <FileText className="size-4" />
                  Download PDF Report
                </Button>
                <Button
                  variant="outline"
                  onClick={() => downloadTextReport(withChoices())}
                  className="gap-2 shadow-[0_0_10px_rgba(218,198,130,0.3)] dark:shadow-[0_0_12px_rgba(218,198,130,0.25)] border-nenya-gold/30 hover:border-nenya-gold/50"
                >
                  <Download className="size-4" />
                  Download Text Report
                </Button>
              </div>
              {hasChoices && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Your downloads also include the breathing and look choices from this visit. They are not part of what you can send below.
                </p>
              )}
            </div>

            <SubmitSensoryReportForm report={buildTextReport(report)} />
          </div>

          {/* Gateway Cards */}
          {examinedLine && <p className="text-sm text-muted-foreground" data-examined-line>{examinedLine}</p>}
          <div className="grid gap-4">
            {gatewayData.map((gd) => {
              const Icon = gatewayIcons[gd.gateway];
              const dataLines = formatGatewayData(gd.gateway, gd.data);
              
              return (
                <Card key={gd.gateway} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="mt-1 flex-shrink-0">
                          <Icon className="size-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg">
                            {gatewayTitles[gd.gateway]}
                          </CardTitle>
                          <CardDescription className="mt-1">
                            {gd.gateway === 'sight' && 'Color-based emotional mapping'}
                            {gd.gateway === 'sound' && 'Sonic qualities of your inner landscape'}
                            {gd.gateway === 'touch' && 'Physical sensations and textures'}
                            {gd.gateway === 'essence' && 'Scent and aromatic associations'}
                            {gd.gateway === 'movement' && 'Direction and flow of energy'}
                            {gd.gateway === 'insight' && 'Patterns of understanding'}
                            {gd.gateway === 'nature' && 'The natural world, in your words'}
                            {gd.gateway === 'story' && 'A moment, told as a story'}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEditGateway(gd.gateway)}
                        className="gap-2 flex-shrink-0"
                      >
                        <Edit2 className="size-3.5" />
                        Edit
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1 text-sm">
                      {dataLines.map((line, idx) => (
                        <div
                          key={idx}
                          className={line.startsWith('  ') ? 'text-muted-foreground pl-4' : ''}
                        >
                          {line}
                        </div>
                      ))}
                    </div>

                    {(() => {
                      // Movement and Insight both offer a freehand drawing,
                      // under gateway-specific field names -- resolve
                      // whichever pair applies rather than duplicating this
                      // render block per gateway.
                      const drawingFields: Partial<Record<Gateway, [string, string]>> = {
                        movement: ['currentMovementDrawing', 'potentialMovementDrawing'],
                        insight: ['currentPatternDrawing', 'potentialPatternDrawing'],
                      };
                      const fields = drawingFields[gd.gateway];
                      if (!fields) return null;
                      const [currentField, potentialField] = fields;
                      const currentDrawing = gd.data[currentField];
                      const potentialDrawing = gd.data[potentialField];
                      if (!currentDrawing && !potentialDrawing) return null;
                      return (
                        <div className="grid grid-cols-2 gap-3 pt-2">
                          {currentDrawing && (
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Present</p>
                              <img
                                src={currentDrawing}
                                alt={DRAWING_ALT_PRESENT}
                                className="w-full rounded border border-border bg-muted/20"
                              />
                            </div>
                          )}
                          {potentialDrawing && (
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Wish</p>
                              <img
                                src={potentialDrawing}
                                alt={DRAWING_ALT_WISH}
                                className="w-full rounded border border-border bg-muted/20"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Body Map -- shared across every gateway, not owned by any one
              of them, so it's its own section rather than nested under a
              gateway card. Only shown if it was actually used. */}
          {bodyMapUsed && (
            <Card className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <User className="size-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-lg">Body Map</CardTitle>
                    <CardDescription className="mt-1">Colors, brush marks and notes placed across your {L('gateways')}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {bodyMapData.imageDataUrl && (
                  <div className="flex items-center justify-between">
                    <div />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.download = `nenya-body-map-${new Date().toISOString().split('T')[0]}.jpg`;
                        link.href = bodyMapData.imageDataUrl!;
                        link.click();
                      }}
                      className="gap-2"
                    >
                      <Download className="size-3.5" />
                      Download
                    </Button>
                  </div>
                )}
                {bodyMapData.imageDataUrl && (
                  <div className="bg-muted/30 rounded-lg p-4 flex justify-center">
                    <img
                      src={bodyMapData.imageDataUrl}
                      alt={bodyMapAltFor(bodyMapData.placements.length, bodyMapData.strokes?.length ?? 0)}
                      className="max-w-full h-auto rounded"
                      style={{ maxHeight: '300px' }}
                    />
                  </div>
                )}
                <div className="space-y-1 text-sm">
                  {formatBodyMapLines(bodyMapData).map((line, idx) => (
                    <div key={idx} className={line.startsWith('  ') ? 'text-muted-foreground pl-4' : ''}>
                      {line}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Continue Button */}
          <div className="flex justify-center pt-8">
            <Button
              size="lg"
              onClick={onContinue}
              className="gap-2 px-12"
            >
              Talk it through with the coach
              <ArrowRight className="size-4" />
            </Button>
          </div>
          <p className="mx-auto max-w-md pt-3 text-center text-xs text-muted-foreground">
            Optional. A short, five-exchange conversation with an early prototype. Nothing you chose in the {L('gateways')} is
            sent anywhere.
          </p>
          <div className="flex justify-center pt-2">
            <SaveReflectionLink />
          </div>
          {onGuestbook && (
            <div className="flex justify-center">
              <button type="button" onClick={onGuestbook} className="min-h-11 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
                Sign Our Guestbook
              </button>
            </div>
          )}
        </div>

        <AppFooter />
      </div>
    </div>
  );
}
