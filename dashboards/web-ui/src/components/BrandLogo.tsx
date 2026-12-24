export default function BrandLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect width="10" height="10" rx="1.8" fill="#f25022" />
      <rect x="12" width="10" height="10" rx="1.8" fill="#7fba00" />
      <rect y="12" width="10" height="10" rx="1.8" fill="#00a4ef" />
      <rect x="12" y="12" width="10" height="10" rx="1.8" fill="#ffb900" />
    </svg>
  );
}
