// "Keep your reflection report": the two downloads, offered on the coach's opening and ending screens. Shown only while this visit has a
// report in memory or breathing and look choices to keep. The file is made on the device (src/lib/reportDownload.ts).
import { Download, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { downloadPdfReport, downloadTextReport, type ReportInput } from '../../lib/reportDownload';
import { currentBreathingChoiceLines, useBreathingChoiceLines } from '../../lib/breathingChoices';

export function ReportDownloads({ report }: { report?: ReportInput }) {
  const hasChoices = useBreathingChoiceLines().length > 0;
  const hasReport = !!report && report.gatewayData.length > 0;
  if (!hasReport && !hasChoices) return null;
  // Read when pressed, so the file holds the choices as they are then.
  const input = (): ReportInput => ({ ...(report ?? { gatewayData: [] }), choices: currentBreathingChoiceLines() });
  const what = !hasReport
    ? 'The breathing and look choices from this visit.'
    : hasChoices ? 'The sensory report made in this visit, with your breathing and look choices.' : 'The sensory report made in this visit.';
  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card/50 p-5" aria-labelledby="report-downloads-title">
      <h2 id="report-downloads-title" className="text-lg">{hasReport ? 'Keep your reflection report' : 'Keep your breathing choices'}</h2>
      <p className="text-sm text-muted-foreground">
        {what} The file is made on your device, and downloading it sends nothing.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={() => void downloadPdfReport(input())} className="min-h-11 gap-2">
          <FileText className="size-4" aria-hidden="true" />
          Download PDF report
        </Button>
        <Button type="button" variant="outline" onClick={() => downloadTextReport(input())} className="min-h-11 gap-2">
          <Download className="size-4" aria-hidden="true" />
          Download text report
        </Button>
      </div>
    </section>
  );
}
