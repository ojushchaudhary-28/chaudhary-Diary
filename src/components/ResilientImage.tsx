import { useState } from 'react';
import { Milk } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F5F8] to-[#E6EBF1] text-[#526071] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Milk className="w-8 h-8 mb-2 text-[#1B5E3F]" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-[#141B24]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
