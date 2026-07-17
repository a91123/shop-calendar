import html2canvas from 'html2canvas';

export async function exportCalendarAsPng(
  element: HTMLElement,
  filename: string
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 1,
    useCORS: true,
    backgroundColor: '#ffffff',
    width: 1080,
    height: 1080,
    windowWidth: 1080,
    windowHeight: 1080,
  });

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));

  if (blob) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        // fall through to the anchor download below on any other share failure
      }
    }
  }

  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
}
