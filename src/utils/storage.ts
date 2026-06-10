const STORAGE_KEY = 'shop-calendar-closed-days';
const SHOP_NAME_KEY = 'shop-calendar-shop-name';
const BG_IMAGE_KEY = 'shop-calendar-bg-image';

// closedDays stored as Record<dateKey, reason>
export function loadClosedDays(): Map<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Map();
    const obj = JSON.parse(raw) as Record<string, string>;
    return new Map(Object.entries(obj));
  } catch {
    return new Map();
  }
}

export function saveClosedDays(days: Map<string, string>): void {
  const obj = Object.fromEntries(days);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
}

export function loadShopName(): string {
  return localStorage.getItem(SHOP_NAME_KEY) ?? '';
}

export function saveShopName(name: string): void {
  localStorage.setItem(SHOP_NAME_KEY, name);
}

// Background image stored as base64 data URL
export function loadBgImage(): string {
  return localStorage.getItem(BG_IMAGE_KEY) ?? '';
}

export function saveBgImage(dataUrl: string): void {
  try {
    localStorage.setItem(BG_IMAGE_KEY, dataUrl);
  } catch {
    // Storage quota exceeded — skip silently
  }
}

export function clearBgImage(): void {
  localStorage.removeItem(BG_IMAGE_KEY);
}

const OVERLAY_OPACITY_KEY = 'shop-calendar-overlay-opacity';

export function loadOverlayOpacity(): number {
  const v = localStorage.getItem(OVERLAY_OPACITY_KEY);
  return v !== null ? Number(v) : 65;
}

export function saveOverlayOpacity(v: number): void {
  localStorage.setItem(OVERLAY_OPACITY_KEY, String(v));
}

const CLOSED_BG_COLOR_KEY  = 'shop-calendar-closed-bg-color';
const CLOSED_TEXT_COLOR_KEY = 'shop-calendar-closed-text-color';
const HEADER_BG_COLOR_KEY  = 'shop-calendar-header-bg-color';

export const DEFAULT_COLORS = {
  closedBg:   '#E53E3E',
  closedText: '#ffffff',
  headerBg:   '#ffffff',
} as const;

export function loadClosedBgColor():   string { return localStorage.getItem(CLOSED_BG_COLOR_KEY)   ?? DEFAULT_COLORS.closedBg; }
export function loadClosedTextColor(): string { return localStorage.getItem(CLOSED_TEXT_COLOR_KEY) ?? DEFAULT_COLORS.closedText; }
export function loadHeaderBgColor():   string { return localStorage.getItem(HEADER_BG_COLOR_KEY)   ?? DEFAULT_COLORS.headerBg; }

export function saveClosedBgColor(v: string):   void { localStorage.setItem(CLOSED_BG_COLOR_KEY,   v); }
export function saveClosedTextColor(v: string): void { localStorage.setItem(CLOSED_TEXT_COLOR_KEY, v); }
export function saveHeaderBgColor(v: string):   void { localStorage.setItem(HEADER_BG_COLOR_KEY,   v); }

export function resetColors(): void {
  localStorage.removeItem(CLOSED_BG_COLOR_KEY);
  localStorage.removeItem(CLOSED_TEXT_COLOR_KEY);
  localStorage.removeItem(HEADER_BG_COLOR_KEY);
}

const DEFAULT_WEEKDAYS_KEY = 'shop-calendar-default-weekdays';

export function loadDefaultWeekdays(): Set<number> {
  try {
    const raw = localStorage.getItem(DEFAULT_WEEKDAYS_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch { return new Set(); }
}

export function saveDefaultWeekdays(days: Set<number>): void {
  localStorage.setItem(DEFAULT_WEEKDAYS_KEY, JSON.stringify([...days]));
}

const OPEN_OVERRIDES_KEY = 'shop-calendar-open-overrides';

export function loadOpenOverrides(): Set<string> {
  try {
    const raw = localStorage.getItem(OPEN_OVERRIDES_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch { return new Set(); }
}

export function saveOpenOverrides(overrides: Set<string>): void {
  localStorage.setItem(OPEN_OVERRIDES_KEY, JSON.stringify([...overrides]));
}
