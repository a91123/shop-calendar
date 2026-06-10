import React from 'react';

interface CalendarProps {
  year: number;
  month: number;
  closedDays: Map<string, string>;
  defaultWeekdays: Set<number>;
  openOverrides: Set<string>;
  shopName: string;
  bgImage: string;
  overlayOpacity: number;
  closedBgColor: string;
  closedTextColor: string;
  headerBgColor: string;
  onDayClick: (dateKey: string, day: number) => void;
  isExporting: boolean;
}

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

export function toKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function getFirstWeekday(year: number, month: number) {
  return new Date(year, month - 1, 1).getDay();
}

// Convert #rrggbb to rgba(r,g,b,a) — safe for hex strings from <input type="color">
function hexAlpha(hex: string, a: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

const Calendar: React.FC<CalendarProps> = ({
  year, month, closedDays, defaultWeekdays, openOverrides,
  shopName, bgImage, overlayOpacity,
  closedBgColor, closedTextColor, headerBgColor,
  onDayClick, isExporting,
}) => {
  const daysInMonth = getDaysInMonth(year, month);
  const firstWeekday = getFirstWeekday(year, month);

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const hasBg = !!bgImage;
  const alpha = overlayOpacity / 100;

  const openCellBg   = hasBg ? `rgba(255,255,255,${alpha})` : '#ffffff';
  const emptyCellBg  = hasBg ? `rgba(255,255,255,${alpha * 0.5})` : 'rgba(249,250,251,0.6)';
  const closedCellBg = hasBg ? hexAlpha(closedBgColor, 0.88) : closedBgColor;
  const headerBg     = hasBg ? hexAlpha(headerBgColor, Math.min(alpha + 0.2, 0.95)) : headerBgColor;

  const sundayColour  = '#dc2626';
  const saturdayColour = '#2563eb';

  const FONT = '"PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif';

  const PAD = 52;

  return (
    <div style={{
      width: 1080, height: 1080,
      fontFamily: FONT,
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background */}
      {hasBg
        ? <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0 }} />
        : <div style={{ position: 'absolute', inset: 0, backgroundColor: '#ffffff', zIndex: 0 }} />
      }

      {/* Main content */}
      <div style={{
        position: 'absolute',
        top: PAD, left: PAD, right: PAD, bottom: PAD,
        zIndex: 1,
        display: 'flex', flexDirection: 'column',
      }}>

        {/* Header */}
        <div style={{
          textAlign: 'center', marginBottom: 24,
          backgroundColor: headerBg,
          padding: '14px 20px', borderRadius: 14,
        }}>
          {shopName && (
            <div style={{ fontSize: 50, fontWeight: 700, color: '#1a1a1a', lineHeight: 1.15, marginBottom: 8, letterSpacing: '0.04em' }}>
              {shopName}
            </div>
          )}
          <div style={{ fontSize: shopName ? 34 : 48, fontWeight: 600, color: '#374151', letterSpacing: '0.04em' }}>
            {year}年{month}月 店休表
          </div>
        </div>

        {/* Weekday headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5, marginBottom: 5 }}>
          {WEEKDAY_HEADERS.map((h, i) => (
            <div key={h} style={{
              textAlign: 'center', fontSize: 22, fontWeight: 700,
              lineHeight: 1, paddingBottom: 8,
              color: i === 0 ? sundayColour : i === 6 ? saturdayColour : '#4b5563',
              borderBottom: hasBg ? '2px solid rgba(100,100,100,0.3)' : '2px solid #e5e7eb',
            }}>
              {h}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5, flex: 1 }}>
              {week.map((day, di) => {
                if (day === null) {
                  return <div key={di} style={{ backgroundColor: emptyCellBg, borderRadius: 8 }} />;
                }

                const key = toKey(year, month, day);
                const weekday = new Date(year, month - 1, day).getDay();
                const isOpenOverride = openOverrides.has(key);
                const isManualClosed = closedDays.has(key);
                const isDefaultClosed = defaultWeekdays.has(weekday);
                const isClosed = !isOpenOverride && (isManualClosed || isDefaultClosed);
                const reason = closedDays.get(key) ?? '';
                const isSun = di === 0;
                const isSat = di === 6;

                const numColour = isClosed
                  ? closedTextColor
                  : isSun ? sundayColour : isSat ? saturdayColour : '#1f2937';

                return (
                  <div
                    key={di}
                    onClick={isExporting ? undefined : () => onDayClick(key, day)}
                    style={{
                      position: 'relative',
                      backgroundColor: isClosed ? closedCellBg : openCellBg,
                      border: isClosed
                        ? 'none'
                        : hasBg ? '1.5px solid rgba(200,200,200,0.5)' : `2px solid ${isSun || isSat ? '#fee2e2' : '#e5e7eb'}`,
                      borderRadius: 10,
                      cursor: isExporting ? 'default' : 'pointer',
                      userSelect: 'none',
                      transition: 'background-color 0.15s',
                    }}
                  >
                    {/*
                      Centering strategy: position:absolute fills the grid cell,
                      display:table + table-cell + verticalAlign:middle works in html2canvas
                      unlike flex align-items which html2canvas misrenders in grid contexts.
                    */}
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      display: 'table', width: '100%', height: '100%',
                    }}>
                      <div style={{
                        display: 'table-cell',
                        verticalAlign: 'middle',
                        textAlign: 'center',
                        padding: '5px 3px',
                      }}>
                        <div style={{ fontSize: 30, fontWeight: isClosed ? 700 : 500, color: numColour, lineHeight: 1 }}>
                          {day}
                        </div>
                        {isClosed && (
                          <>
                            <div style={{ fontSize: 20, fontWeight: 700, color: closedTextColor, marginTop: 5, letterSpacing: '0.05em', lineHeight: 1 }}>
                              店休
                            </div>
                            {reason && (
                              <div style={{ fontSize: 12, color: closedTextColor, marginTop: 4, lineHeight: 1.35, wordBreak: 'break-all', whiteSpace: 'normal', padding: '0 3px', opacity: 0.9 }}>
                                {reason}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

      </div>

    </div>
  );
};

export default Calendar;
