import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';

export default function NotFound() {
  return (
    <SiteChrome title="Page not found" lead="That page does not exist.">
      <p><Link className="pf-btn" href="/">Back to policies</Link></p>
    </SiteChrome>
  );
}
