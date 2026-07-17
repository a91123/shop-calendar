import React, { useRef, useState, useCallback, useEffect } from 'react';
import Calendar from './components/Calendar';
import ExportButton from './components/ExportButton';
import ReasonModal, { formatDateLabel } from './components/ReasonModal';
import type { ClosedState } from './components/ReasonModal';
import { exportCalendarAsPng } from './utils/export';
import {
  loadClosedDays, saveClosedDays,
  loadShopName, saveShopName,
  loadBgImage, saveBgImage, clearBgImage,
  loadOverlayOpacity, saveOverlayOpacity,
  loadDefaultWeekdays, saveDefaultWeekdays,
  loadOpenOverrides, saveOpenOverrides,
  loadClosedBgColor, saveClosedBgColor,
  loadClosedTextColor, saveClosedTextColor,
  loadHeaderBgColor, saveHeaderBgColor,
  resetColors, DEFAULT_COLORS,
} from './utils/storage';
import './index.css';

interface ModalState {
  dateKey: string;
  day: number;
  closedState: ClosedState;
  initialReason: string;
}

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <span className="text-sm text-gray-600 whitespace-nowrap">{label}</span>
      <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-gray-300 flex-shrink-0">
        <div style={{ backgroundColor: value, position: 'absolute', inset: 0 }} />
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />
      </div>
    </label>
  );
}

function App() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [closedDays, setClosedDays] = useState<Map<string, string>>(() => loadClosedDays());
  const [defaultWeekdays, setDefaultWeekdays] = useState<Set<number>>(() => loadDefaultWeekdays());
  const [openOverrides, setOpenOverrides] = useState<Set<string>>(() => loadOpenOverrides());
  const [shopName, setShopName] = useState(() => loadShopName());
  const [bgImage, setBgImage] = useState(() => loadBgImage());
  const [overlayOpacity, setOverlayOpacity] = useState(() => loadOverlayOpacity());
  const [closedBgColor, setClosedBgColor] = useState(() => loadClosedBgColor());
  const [closedTextColor, setClosedTextColor] = useState(() => loadClosedTextColor());
  const [headerBgColor, setHeaderBgColor] = useState(() => loadHeaderBgColor());
  const [isExporting, setIsExporting] = useState(false);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [previewScale, setPreviewScale] = useState(1);

  const calendarRef = useRef<HTMLDivElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const update = () => setPreviewScale(Math.min((window.innerWidth - 64) / 1080, 1));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const getClosedState = useCallback((dateKey: string, day: number): ClosedState => {
    const weekday = new Date(year, month - 1, day).getDay();
    if (openOverrides.has(dateKey)) return 'open-override';
    if (closedDays.has(dateKey)) return 'manual';
    if (defaultWeekdays.has(weekday)) return 'default';
    return 'open';
  }, [year, month, closedDays, defaultWeekdays, openOverrides]);

  const handleDayClick = useCallback((dateKey: string, day: number) => {
    setModal({ dateKey, day, closedState: getClosedState(dateKey, day), initialReason: closedDays.get(dateKey) ?? '' });
  }, [getClosedState, closedDays]);

  const handleModalConfirm = (reason: string) => {
    if (!modal) return;
    setClosedDays(prev => { const n = new Map(prev); n.set(modal.dateKey, reason); saveClosedDays(n); return n; });
    setOpenOverrides(prev => { if (!prev.has(modal.dateKey)) return prev; const n = new Set(prev); n.delete(modal.dateKey); saveOpenOverrides(n); return n; });
    setModal(null);
  };

  const handleOpenDay = () => {
    if (!modal) return;
    const { dateKey } = modal;
    const weekday = new Date(year, month - 1, modal.day).getDay();
    setClosedDays(prev => { if (!prev.has(dateKey)) return prev; const n = new Map(prev); n.delete(dateKey); saveClosedDays(n); return n; });
    if (modal.closedState === 'open-override') {
      setOpenOverrides(prev => { const n = new Set(prev); n.delete(dateKey); saveOpenOverrides(n); return n; });
    } else if (defaultWeekdays.has(weekday)) {
      setOpenOverrides(prev => { const n = new Set(prev); n.add(dateKey); saveOpenOverrides(n); return n; });
    }
    setModal(null);
  };

  const handleToggleDefaultWeekday = (wd: number) => {
    const isRemoving = defaultWeekdays.has(wd);
    setDefaultWeekdays(prev => { const n = new Set(prev); n.has(wd) ? n.delete(wd) : n.add(wd); saveDefaultWeekdays(n); return n; });
    if (isRemoving) {
      setOpenOverrides(prev => {
        const n = new Set([...prev].filter(key => {
          const [y, m, d] = key.split('-').map(Number);
          return new Date(y, m - 1, d).getDay() !== wd;
        }));
        if (n.size === prev.size) return prev;
        saveOpenOverrides(n);
        return n;
      });
    }
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { const d = ev.target?.result as string; setBgImage(d); saveBgImage(d); };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetColors = () => {
    resetColors();
    setClosedBgColor(DEFAULT_COLORS.closedBg);
    setClosedTextColor(DEFAULT_COLORS.closedText);
    setHeaderBgColor(DEFAULT_COLORS.headerBg);
  };

  const handleExport = async () => {
    if (!calendarRef.current) return;
    setIsExporting(true);
    try {
      await exportCalendarAsPng(calendarRef.current, `${year}-${String(month).padStart(2, '0')}_店休表.png`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="flex flex-col items-center gap-6">

        {/* Controls */}
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm p-5 flex flex-col gap-5">
          <h1 className="text-2xl font-bold text-gray-800 text-center tracking-wide">店休日曆製作工具</h1>

          {/* Shop name */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">店家名稱</label>
            <input type="text" value={shopName} onChange={e => { setShopName(e.target.value); saveShopName(e.target.value); }}
              placeholder="請輸入店家名稱" className="w-full border border-gray-300 rounded-lg px-4 py-2 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent" />
          </div>

          {/* Default weekdays */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">每週預設店休日</label>
            <div className="flex gap-2">
              {WEEKDAY_LABELS.map((label, i) => (
                <button key={i} onClick={() => handleToggleDefaultWeekday(i)}
                  className={`flex-1 h-10 rounded-lg text-sm font-bold transition-colors ${defaultWeekdays.has(i) ? 'bg-red-600 text-white shadow-sm' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>
                  {label}
                </button>
              ))}
            </div>
            {defaultWeekdays.size > 0 && (
              <p className="text-xs text-red-500 mt-1.5">
                每週{[...defaultWeekdays].sort().map(d => WEEKDAY_LABELS[d]).join('、')} 自動標記店休
              </p>
            )}
          </div>

          {/* Color controls */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-600">顏色設定</label>
              <button onClick={handleResetColors} className="text-xs text-gray-400 hover:text-red-500 transition-colors underline underline-offset-2">
                重設預設顏色
              </button>
            </div>
            <div className="flex flex-wrap gap-5 items-center">
              <ColorPicker label="店休顏色" value={closedBgColor} onChange={v => { setClosedBgColor(v); saveClosedBgColor(v); }} />
              <ColorPicker label="文字顏色" value={closedTextColor} onChange={v => { setClosedTextColor(v); saveClosedTextColor(v); }} />
              <ColorPicker label="標題底色" value={headerBgColor} onChange={v => { setHeaderBgColor(v); saveHeaderBgColor(v); }} />
            </div>
          </div>

          {/* Background image */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">底圖（選填）</label>
            <div className="flex items-center gap-3 flex-wrap">
              <button onClick={() => bgInputRef.current?.click()} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors">
                {bgImage ? '更換底圖' : '上傳底圖'}
              </button>
              {bgImage ? (
                <>
                  <img src={bgImage} alt="底圖預覽" className="h-10 w-10 object-cover rounded-md border border-gray-200" />
                  <button onClick={() => { setBgImage(''); clearBgImage(); }} className="text-sm text-red-500 hover:text-red-700 transition-colors">移除底圖</button>
                </>
              ) : <span className="text-xs text-gray-400">JPG / PNG，作為日曆背景</span>}
            </div>
            <input ref={bgInputRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
            {bgImage && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-sm text-gray-500 whitespace-nowrap">格子透明度</span>
                <input type="range" min={20} max={95} value={overlayOpacity} onChange={e => { const v = Number(e.target.value); setOverlayOpacity(v); saveOverlayOpacity(v); }} className="flex-1 accent-red-500" />
                <span className="text-sm text-gray-600 w-10 text-right">{overlayOpacity}%</span>
              </div>
            )}
          </div>

          {/* Month navigation */}
          <div className="flex items-center justify-between">
            <button onClick={() => { if (month === 1) { setYear(y => y - 1); setMonth(12); } else setMonth(m => m - 1); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors">← 上個月</button>
            <span className="text-xl font-semibold text-gray-800">{year}年{month}月</span>
            <button onClick={() => { if (month === 12) { setYear(y => y + 1); setMonth(1); } else setMonth(m => m + 1); }} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors">下個月 →</button>
          </div>

          <p className="text-sm text-gray-500 text-center">點擊日期可標記店休、加理由、或覆蓋預設</p>
        </div>

        {/* Scaled preview (visual only, never touched during export) */}
        <div style={{ width: 1080 * previewScale, height: 1080 * previewScale, flexShrink: 0, position: 'relative', borderRadius: 12, boxShadow: '0 4px 24px rgba(0,0,0,0.15)', overflow: 'hidden' }}>
          <div style={{ width: 1080, height: 1080, transform: `scale(${previewScale})`, transformOrigin: 'top left', position: 'absolute', top: 0, left: 0 }}>
            <Calendar
              year={year} month={month}
              closedDays={closedDays} defaultWeekdays={defaultWeekdays} openOverrides={openOverrides}
              shopName={shopName} bgImage={bgImage} overlayOpacity={overlayOpacity}
              closedBgColor={closedBgColor} closedTextColor={closedTextColor} headerBgColor={headerBgColor}
              onDayClick={handleDayClick} isExporting={isExporting}
            />
          </div>
        </div>

        {/* Off-screen full-size copy, captured for PNG export so the visible preview is never resized/flashed */}
        <div style={{ position: 'fixed', top: 0, left: -10000, width: 1080, height: 1080, pointerEvents: 'none' }} aria-hidden="true">
          <div ref={calendarRef} style={{ width: 1080, height: 1080 }}>
            <Calendar
              year={year} month={month}
              closedDays={closedDays} defaultWeekdays={defaultWeekdays} openOverrides={openOverrides}
              shopName={shopName} bgImage={bgImage} overlayOpacity={overlayOpacity}
              closedBgColor={closedBgColor} closedTextColor={closedTextColor} headerBgColor={headerBgColor}
              onDayClick={() => {}} isExporting={true}
            />
          </div>
        </div>

        <ExportButton onClick={handleExport} isExporting={isExporting} />
        <p className="text-xs text-gray-400 pb-4">匯出為 1080×1080 PNG，適合 Facebook / Instagram 方形貼文</p>
      </div>

      {modal && (
        <ReasonModal
          dateLabel={formatDateLabel(year, month, modal.day)}
          initialReason={modal.initialReason}
          closedState={modal.closedState}
          onConfirm={handleModalConfirm}
          onOpenDay={handleOpenDay}
          onCancel={() => setModal(null)}
        />
      )}
    </div>
  );
}

export default App;
