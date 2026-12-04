import { sanitizeUrl, type PortfolioData } from '../data/defaultPortfolio';
import { downloadGeneratedResumePdf } from './generateResumePdf';

export async function triggerResumeDownload(
  data: PortfolioData,
  sessionResumeBlobUrl?: string | null
): Promise<void> {
  const fileName = data.profile.resumeFileName || 'Kapil_Lakhera_Resume.pdf';

  if (sessionResumeBlobUrl) {
    const a = document.createElement('a');
    a.href = sessionResumeBlobUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  const safeResumeUrl = sanitizeUrl(data.profile.resumeUrl, '');
  if (safeResumeUrl && safeResumeUrl.startsWith('/')) {
    try {
      const res = await fetch(safeResumeUrl);
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.toLowerCase().includes('pdf')) {
        const blob = await res.blob();
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
        return;
      }
    } catch {
      // Fall back to generated PDF below
    }
  } else if (safeResumeUrl) {
    const a = document.createElement('a');
    a.href = safeResumeUrl;
    a.download = fileName;
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  downloadGeneratedResumePdf(data);
}
