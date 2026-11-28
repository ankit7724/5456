import { CoachingSettings } from '../types';
import { money } from './dateAndFee';

export interface CardRenderInput {
  type: 'receipt' | 'reminder';
  settings: CoachingSettings;
  studentName: string;
  studentClass: string;
  receiptNo?: number;
  paidDate?: string;
  periodLabel?: string;
  amountPaid?: number;
  waivedAmount?: number;
  pendingAmount: number;
  nextDueDate: string;
  lastPaidDate?: string;
  totalPaid?: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderCardToDataUrl(input: CardRenderInput): string {
  const W = 900;
  const H = 1040;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background
  ctx.fillStyle = '#EAEBF5';
  ctx.fillRect(0, 0, W, H);

  // Header Navy Gradient
  const grad = ctx.createLinearGradient(0, 0, W, 240);
  grad.addColorStop(0, '#14172B');
  grad.addColorStop(1, '#232B5C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 240);

  // Header Titles
  ctx.fillStyle = '#FFD45C';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(input.settings.coachingName || 'Coaching Classes', 48, 86);

  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '24px sans-serif';
  ctx.fillText(input.settings.tagline || 'Learn · Practice · Grow', 48, 128);

  // Badge pill
  const isReceipt = input.type === 'receipt';
  ctx.fillStyle = isReceipt ? '#10B981' : '#EF4444';
  drawRoundedRect(ctx, 48, 158, 290, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(
    isReceipt ? `FEE RECEIPT #${input.receiptNo || 1}` : 'FEE REMINDER',
    76,
    190
  );

  // Main white card
  ctx.save();
  ctx.shadowColor = 'rgba(20, 23, 43, 0.14)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 44, 272, W - 88, 610, 30);
  ctx.fill();
  ctx.restore();

  // Student info
  ctx.fillStyle = '#16192C';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(input.studentName, 84, 342);
  ctx.fillStyle = '#5C6380';
  ctx.font = '24px sans-serif';
  ctx.fillText(`Class: ${input.studentClass || '—'}`, 84, 382);

  // Divider
  ctx.strokeStyle = '#E4E7F2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(84, 412);
  ctx.lineTo(W - 84, 412);
  ctx.stroke();

  const rows: Array<{ label: string; value: string; color?: string }> = isReceipt
    ? [
        { label: 'Amount Paid / जमा राशि', value: money(input.amountPaid || 0), color: '#10B981' },
        ...(input.waivedAmount && input.waivedAmount > 0
          ? [{ label: 'Fee Waiver / छूट', value: money(input.waivedAmount), color: '#F59E0B' }]
          : []),
        { label: 'Fee Period / अवधि', value: input.periodLabel || '—' },
        { label: 'Payment Date / तारीख', value: input.paidDate || '—' },
        {
          label: 'Remaining Pending / शेष बकाया',
          value: money(input.pendingAmount),
          color: input.pendingAmount > 0 ? '#EF4444' : '#10B981',
        },
        { label: 'Next Due Date / अगली देय तारीख', value: input.nextDueDate },
      ]
    : [
        { label: 'Pending Fee / बकाया फीस', value: money(input.pendingAmount), color: '#EF4444' },
        { label: 'Due Since / देय तारीख', value: input.nextDueDate },
        { label: 'Total Paid / कुल जमा', value: money(input.totalPaid || 0), color: '#10B981' },
        { label: 'Last Payment / आखिरी जमा', value: input.lastPaidDate || '—' },
      ];

  let y = 474;
  rows.forEach((r) => {
    ctx.fillStyle = '#5C6380';
    ctx.font = '23px sans-serif';
    ctx.fillText(r.label, 84, y);

    ctx.fillStyle = r.color || '#16192C';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(r.value, W - 84, y);
    ctx.textAlign = 'left';
    y += 68;
  });

  // Footer
  ctx.fillStyle = '#1C2042';
  drawRoundedRect(ctx, 44, 906, W - 88, 92, 24);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '22px sans-serif';
  const contact = input.settings.phone ? `📞 ${input.settings.phone}` : 'Coaching Manager';
  const addr = input.settings.address ? `📍 ${input.settings.address}` : '';
  ctx.fillText(contact, 78, 960);
  if (addr) {
    ctx.textAlign = 'right';
    ctx.fillText(addr, W - 78, 960);
    ctx.textAlign = 'left';
  }

  return canvas.toDataURL('image/png');
}
