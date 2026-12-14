import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { APP_LOGO_URL } from '../../constants/storeData';

export function ProductImage({
  src,
  alt,
  className = ''
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F2F2F7] to-[#E5E5EA] text-[#8E8E93] p-2 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-6 h-6 opacity-60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export function PriceText({
  amount,
  decimals
}: {
  amount: number;
  decimals?: number;
}) {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-MY', {
    minimumFractionDigits: decimals ?? 0,
    maximumFractionDigits: decimals ?? 2
  }).format(safeAmount);

  return (
    <span className="tabular-nums">
      <span className="text-[0.7em] font-semibold mr-0.5">RM</span>
      {formatted}
    </span>
  );
}

export function AppLogo({ className = 'w-10 h-10' }: { className?: string }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`${className} text-[#1C1C1E] flex items-center justify-center font-extrabold text-[15px] shrink-0`}
      >
        iS
      </div>
    );
  }

  return (
    <div
      className={`${className} overflow-hidden flex items-center justify-center shrink-0`}
    >
      <img
        src={APP_LOGO_URL}
        alt="iStore Logo"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
