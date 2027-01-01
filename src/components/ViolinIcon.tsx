import React from 'react';

export function ViolinIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      {/* Scroll & Pegbox */}
      <circle cx="19.5" cy="4.5" r="1.5" />
      <path d="M18.5 5.5l-4 4" />
      {/* Fingerboard & Neck */}
      <path d="M14.5 9.5l-2 2" />
      {/* Violin Body: Upper Bout, C-Bout Waist, Lower Bout */}
      <path d="M15.5 12.5c1 .5 1.5 1.5 1.2 2.7-.3 1.1-1.2 1.8-1 2.8.2 1 1.2 1.8 1.5 2.5-1.5.8-3.5.5-5-.5-1.2-1-1.8-2.3-1.6-3.7.2-1.1 1-1.8 1-2.8 0-1-1-1.8-1-2.8 0-1.5 1.2-2.7 2.7-2.7.8 0 1.5.3 1.8 1" />
      {/* F-holes */}
      <path d="M12.5 14.5c.2-.4.4-.3.4 0s-.2.7-.4.5" strokeWidth="1.5" />
      <path d="M14.5 16.5c.2-.4.4-.3.4 0s-.2.7-.4.5" strokeWidth="1.5" />
      {/* Bow */}
      <line x1="3.5" y1="20.5" x2="20.5" y2="3.5" />
      <line x1="3" y1="21" x2="4.5" y2="19.5" />
      <line x1="19.5" y1="4.5" x2="21" y2="3" />
    </svg>
  );
}

export default ViolinIcon;
