import { useState } from 'react';
import { Rabbit } from 'lucide-react';

/**
 * Lulu Tokki brand mark. Renders /logo.png, falling back to a rabbit
 * icon if the image is missing (e.g. before the asset is added).
 */
export default function Logo({ size = 44, fit = 'contain', round = false, natural = false }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <Rabbit size={Math.round(size * 0.8)} role="img" aria-label="Lulu Tokki" />
    );
  }

  return (
    <img
      src="/logo-mark.webp"
      loading="eager"
      alt="Lulu Tokki"
      width={size}
      height={natural ? undefined : size}
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: natural ? 'auto' : size,
        objectFit: fit,
        borderRadius: round ? '50%' : 16,
        display: 'block',
        flexShrink: 0,
      }}
    />
  );
}
