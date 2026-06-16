import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = 'w-8 h-8', size }) => {
  const inlineStyle = size ? { width: size, height: size } : {};

  return (
    <img 
      src="/logo.png" 
      alt="Carbonly Logo" 
      className={className} 
      style={inlineStyle}
      onError={(e) => {
        const target = e.currentTarget;
        target.onerror = null;
        target.style.display = 'none';
        const fallback = document.createElement('span');
        fallback.textContent = '🌿';
        fallback.className = className;
        fallback.style.display = 'inline-flex';
        fallback.style.alignItems = 'center';
        fallback.style.justifyContent = 'center';
        fallback.style.fontSize = '1.5em';
        target.parentNode?.insertBefore(fallback, target);
      }}
    />
  );
};
