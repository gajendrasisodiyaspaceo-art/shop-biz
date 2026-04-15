import { useTranslation } from 'react-i18next';
import { Check, X } from 'lucide-react';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'receipt_confirmed'];

export default function OrderTimeline({ status }) {
  const { t } = useTranslation();
  const isCancelled = status === 'cancelled';
  const currentIdx = STEPS.indexOf(status);

  return (
    <div className="flex items-center w-full">
      {STEPS.map((step, idx) => {
        const isCompleted = !isCancelled && idx < currentIdx;
        const isCurrent = !isCancelled && idx === currentIdx;

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  isCancelled
                    ? 'bg-red-100 text-red-500'
                    : isCompleted
                    ? 'bg-green-500 text-white'
                    : isCurrent
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {isCompleted ? <Check size={14} /> : idx + 1}
              </div>
              <p
                className={`mt-1.5 text-[10px] font-medium capitalize ${
                  isCancelled
                    ? 'text-red-500'
                    : isCompleted || isCurrent
                    ? 'text-gray-800'
                    : 'text-gray-400'
                }`}
              >
                {t(`status.${step}`)}
              </p>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 ${
                  !isCancelled && idx < currentIdx ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        );
      })}
      {isCancelled && (
        <div className="ms-4 flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center">
            <X size={14} />
          </div>
          <p className="mt-1.5 text-[10px] font-medium text-red-500">{t('status.cancelled')}</p>
        </div>
      )}
    </div>
  );
}
