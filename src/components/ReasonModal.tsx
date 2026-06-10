import React, { useEffect, useRef, useState } from 'react';

export type ClosedState = 'open' | 'manual' | 'default' | 'open-override';

interface ReasonModalProps {
  dateLabel: string;
  initialReason: string;
  closedState: ClosedState;
  onConfirm: (reason: string) => void;  // mark closed or update reason
  onOpenDay: () => void;                // force open (remove closure / add override)
  onCancel: () => void;
}

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

export function formatDateLabel(year: number, month: number, day: number): string {
  const wd = new Date(year, month - 1, day).getDay();
  return `${month}月${day}日（${WEEKDAY_LABELS[wd]}）`;
}

const ReasonModal: React.FC<ReasonModalProps> = ({
  dateLabel, initialReason, closedState, onConfirm, onOpenDay, onCancel,
}) => {
  const [reason, setReason] = useState(initialReason);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 50); }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') onConfirm(reason);
    if (e.key === 'Escape') onCancel();
  };

  const isOpenOverride = closedState === 'open-override';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-6 w-80 flex flex-col gap-4"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: '"PingFang TC", "Microsoft JhengHei", sans-serif' }}
      >
        {/* Title */}
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800">{dateLabel}</div>
          {closedState === 'default' && (
            <div className="mt-1 inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-2 py-0.5 rounded-full">
              每週預設店休日
            </div>
          )}
          {closedState === 'open-override' && (
            <div className="mt-1 inline-block bg-green-100 text-green-600 text-xs font-semibold px-2 py-0.5 rounded-full">
              已手動設為開放
            </div>
          )}
        </div>

        {/* Reason input — shown for all states except open-override */}
        {!isOpenOverride && (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              店休理由 <span className="text-gray-400">（選填）</span>
            </label>
            <input
              ref={inputRef}
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={12}
              placeholder="例：進貨、家庭因素…"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-red-400"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{reason.length}/12</p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-2">

          {/* open-override: only option is revert to default */}
          {isOpenOverride && (
            <button
              onClick={onOpenDay}
              className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-xl transition-colors"
            >
              恢復預設店休
            </button>
          )}

          {/* default: save reason + open this day */}
          {closedState === 'default' && (
            <>
              <button
                onClick={() => onConfirm(reason)}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
              >
                儲存理由
              </button>
              <button
                onClick={onOpenDay}
                className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
              >
                此日開放（覆蓋預設）
              </button>
            </>
          )}

          {/* manual: save + remove */}
          {closedState === 'manual' && (
            <>
              <button
                onClick={() => onConfirm(reason)}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
              >
                儲存
              </button>
              <button
                onClick={onOpenDay}
                className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
              >
                移除店休
              </button>
            </>
          )}

          {/* open: mark as closed */}
          {closedState === 'open' && (
            <button
              onClick={() => onConfirm(reason)}
              className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
            >
              標記店休
            </button>
          )}

          <button
            onClick={onCancel}
            className="w-full py-2 text-gray-400 hover:text-gray-600 text-sm transition-colors"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReasonModal;
