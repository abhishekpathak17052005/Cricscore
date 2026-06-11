import PDFDocument from 'pdfkit';

const createPdfBuffer = (writeContent) => new Promise((resolve, reject) => {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  doc.on('end', () => resolve(Buffer.concat(chunks)));
  doc.on('error', reject);
  writeContent(doc);
  doc.end();
});

export const exportScorecardPdf = async ({ title, scorecard }) => createPdfBuffer((doc) => {
  doc.fontSize(20).fillColor('#0f172a').text(title);
  doc.moveDown();
  doc.fontSize(12).fillColor('#111827').text(`Score: ${scorecard.currentScore}`);
  doc.text(`Overs: ${scorecard.overs}`);
  doc.text(`Run Rate: ${scorecard.currentRunRate}`);
  doc.text(`Target: ${scorecard.target ?? 'N/A'}`);
  doc.moveDown();
  doc.text('Recent Balls: ' + (scorecard.recentBalls?.join(' ') ?? ''));
});

export const exportPlainReportPdf = async ({ title, rows }) => createPdfBuffer((doc) => {
  doc.fontSize(20).text(title);
  doc.moveDown();
  rows.forEach((row) => doc.fontSize(11).text(row));
});
