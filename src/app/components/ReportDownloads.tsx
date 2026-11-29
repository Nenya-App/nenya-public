// "Keep your reflection report": the two downloads, offered on the coach's opening and ending screens. Shown only while this visit has a
// report in memory. The file is made on the device (src/lib/reportDownload.ts).
import { Download, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { downloadPdfReport, downloadTextReport, type ReportInput } from '../../lib/reportDownload';

export function ReportDownloads({ report }: { report?: ReportInput }) {
  if (!report || report.gatewayData.length === 0) return null;
  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card/50 p-5" aria-labelledby="report-downloads-title">
      <h2 id="report-downloads-title" className="text-lg">Keep your reflection report</h2>
      <p className="text-sm text-muted-foreground">
        The sensory report made in this visit. The file is made on your device, and downloading it sends nothing.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={() => void downloadPdfReport(report)} className="min-h-11 gap-2">
          <FileText className="size-4" aria-hidden="true" />
          Download PDF report
        </Button>
        <Button type="button" variant="outline" onClick={() => downloadTextReport(report)} className="min-h-11 gap-2">
          <Download className="size-4" aria-hidden="true" />
          Download text report
        </Button>
      </div>
    </section>
  );
}
