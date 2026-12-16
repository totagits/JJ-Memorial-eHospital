/**
 * Standalone, self-contained browser PDF receipt for the fictional public showcase.
 * Do not call a billing API. This is not a fiscal receipt and contains no live data.
 */
export interface DemoReceipt {
  number: string;
  patient: string;
  patientId: string;
  date: string;
  amount: number;
  invoice: string;
  method: string;
}
export function openDemoReceiptPdf(receipt: DemoReceipt): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, canvas.height);
  ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, W, 210);
  ctx.fillStyle = '#f97316'; ctx.fillRect(0, 210, W, 11);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px Arial'; ctx.fillText('TOTAG IT SERVICES', 84, 93);
  ctx.font = '25px Arial'; ctx.fillText('A division of TOTAG GROUP OF COMPANIES LTD', 86, 145);
  ctx.font = '22px Arial'; ctx.fillText('Monrovia, Liberia  |  info@totaggroup.com', 86, 184);
  ctx.fillStyle = '#111827'; ctx.font = 'bold 46px Arial'; ctx.fillText('eHOSPITAL - SAMPLE PAYMENT RECEIPT', 83, 310);
  ctx.fillStyle = '#475569'; ctx.font = '24px Arial'; ctx.fillText('J & J Memorial eHospital (fictional demo institution)', 85, 360);
  ctx.fillStyle = '#78350f'; ctx.fillRect(82, 404, 1074, 80);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 25px Arial';
  ctx.fillText('SIMULATION ONLY - NOT VALID AS PROOF OF PAYMENT', 115, 455);
  const rows: [string,string][] = [
    ['Receipt reference',receipt.number],
    ['Invoice reference',receipt.invoice],
    ['Patient',receipt.patient],
    ['Patient ID',receipt.patientId],
    ['Recorded on',receipt.date],
    ['Payment method',receipt.method],
    ['Payment status','PAID - SIMULATED'],
  ];
  let y = 570;
  for (const [title,value] of rows) {
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(83, y-43, 1074, 71);
    ctx.fillStyle = '#475569'; ctx.font = '24px Arial'; ctx.fillText(title, 109, y);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 25px Arial'; ctx.fillText(value, 495, y);
    y+=88;
  }
  ctx.fillStyle = '#14532d'; ctx.fillRect(84, 1190, 1072, 132);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 29px Arial'; ctx.fillText('TOTAL SIMULATED PAYMENT', 115, 1243);
  ctx.font = 'bold 47px Arial'; ctx.fillText('US$'+receipt.amount.toFixed(2), 835, 1268);
  ctx.fillStyle = '#334155'; ctx.font = '23px Arial';
  ctx.fillText('Produced for demonstration of a proposed healthcare billing workflow.', 84, 1415);
  ctx.fillText('No real payment has been received and no clinical data is represented.', 84, 1454);
  ctx.fillStyle = '#14532d'; ctx.fillRect(0, 1657, W, 97);
  ctx.fillStyle = '#ffffff'; ctx.font = '22px Arial';
  ctx.fillText('TOTAG GROUP OF COMPANIES LTD  |  +231 777 666 999  |  totaggroup.com', 78, 1716);

  // JPEG image embedded in a one-page PDF. Avoid third-party PDF dependencies.
  const base64 = canvas.toDataURL('image/jpeg', 0.91).split(',')[1];
  const bytes = Uint8Array.from(atob(base64), c=>c.charCodeAt(0));
  const enc = new TextEncoder();
  const segments: Uint8Array[] = [];
  let size = 0;
  const offsets: number[] = [0];
  const add = (chunk: string | Uint8Array) => {
    const data = typeof chunk === 'string' ? enc.encode(chunk) : chunk;
    segments.push(data);size += data.length;
  };
  add('%PDF-1.4\n');
  const obj=(id:number, body: string | Uint8Array, after?:string)=>{
    offsets[id]=size; add(id+' 0 obj\n');
    add(body); if(after)add(after);
    add('\nendobj\n');
  };
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>');
  offsets[4]=size;add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');
  add(bytes);add('\nendstream\nendobj\n');
  const commands = 'q\n595 0 0 842 0 0 cm\n/Im1 Do\nQ\n';
  obj(5,'<< /Length '+enc.encode(commands).length+' >>\nstream\n'+commands+'endstream');
  const startxref=size;
  add('xref\n0 6\n0000000000 65535 f \n');
  for(let i=1;i<=5;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
  add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+startxref+'\n%%EOF');
  const pdf = new Blob(segments as BlobPart[], {type:'application/pdf'});
  const url = URL.createObjectURL(pdf);
  const anchor=document.createElement('a');
  anchor.href=url;anchor.target='_blank';anchor.rel='noopener';anchor.download=receipt.number+'.pdf';
  anchor.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),60000);
}
