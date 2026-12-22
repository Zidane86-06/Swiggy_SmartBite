import React, { useState } from 'react';

export default function FoodImage({ src, alt, fallbackEmoji = '🍽️', className = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-swiggy-orangeLight via-orange-50 to-amber-100 text-4xl select-none ${className}`}
        aria-label={alt}
      >
        <span>{fallbackEmoji}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
