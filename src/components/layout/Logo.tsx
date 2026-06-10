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
    />
  );
};
