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

  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
}
