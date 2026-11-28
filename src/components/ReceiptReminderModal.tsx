import { useMemo } from 'react';
import { Download, MessageCircle, X } from 'lucide-react';
import { CoachingSettings, Language } from '../types';
import { renderCardToDataUrl } from '../utils/receiptCanvas';
import { money } from '../utils/dateAndFee';
import { tr } from '../i18n';

export interface ReceiptModalPayload {
  type: 'receipt' | 'reminder';
  studentName: string;
  studentClass: string;
  mobile?: string;
  parentMobile?: string;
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

export function ReceiptReminderModal({
  payload,
  settings,
  lang,
  onClose,
}: {
  payload: ReceiptModalPayload;
  settings: CoachingSettings;
  lang: Language;
  onClose: () => void;
}) {
  const imageUrl = useMemo(
    () =>
      renderCardToDataUrl({
        ...payload,
        settings,
      }),
    [payload, settings]
  );

  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download =
      payload.type === 'receipt'
        ? `Receipt_${payload.studentName}_${payload.receiptNo || 1}.png`
        : `FeeReminder_${payload.studentName}.png`;
    link.click();
  };

  const handleWhatsApp = () => {
    const rawPhone = (payload.parentMobile || payload.mobile || '').replace(/\D/g, '');
    const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    const msg =
      payload.type === 'receipt'
        ? `*${settings.coachingName}*\n${tr(lang, 'फीस रसीद', 'Fee Receipt')} #${
            payload.receiptNo || 1
          }\n${tr(lang, 'विद्यार्थी', 'Student')}: ${payload.studentName} (${
            payload.studentClass
          })\n${tr(lang, 'जमा राशि', 'Amount Paid')}: ${money(
            payload.amountPaid || 0
          )}\n${tr(lang, 'अवधि', 'Period')}: ${payload.periodLabel || '—'}\n${tr(
            lang,
            'शेष बकाया',
            'Remaining Due'
          )}: ${money(payload.pendingAmount)}\n${tr(
            lang,
            'धन्यवाद!',
            'Thank you!'
          )}`
        : `*${settings.coachingName}*\n${tr(
            lang,
            'फीस रिमाइंडर',
            'Fee Reminder'
          )}\n${tr(lang, 'प्रिय अभिभावक,', 'Dear Parent,')}\n${
            payload.studentName
          } (${tr(lang, 'कक्षा', 'Class')} ${payload.studentClass}) ${tr(
            lang,
            'की कुल बकाया फीस',
            'has pending fee of'
          )} *${money(payload.pendingAmount)}* ${tr(
            lang,
            `(${payload.nextDueDate} से देय) है। कृपया समय पर जमा करें।`,
            `(due since ${payload.nextDueDate}). Please clear it at the earliest.`
          )}`;

    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="neu-card rounded-[28px] max-w-md w-full p-5 flex flex-col gap-4 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold">
            {payload.type === 'receipt'
              ? tr(lang, 'फीस रसीद कार्ड', 'Fee Receipt Card')
              : tr(lang, 'WhatsApp फीस रिमाइंडर', 'WhatsApp Fee Reminder')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="neu-card-sm w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="neu-inset rounded-[20px] p-2 overflow-auto">
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Generated Receipt or Reminder Card"
              className="w-full rounded-[14px]"
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="neu-press flex items-center justify-center gap-2 py-3 px-4 rounded-[16px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{tr(lang, 'फोटो सेव करें', 'Save Card')}</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="neu-press flex items-center justify-center gap-2 py-3 px-4 rounded-[16px] bg-gradient-to-r from-emerald-500 to-green-600 text-white font-semibold text-sm shadow-lg shadow-emerald-500/25 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
