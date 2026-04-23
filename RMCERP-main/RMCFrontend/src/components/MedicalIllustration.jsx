import React from 'react';

const MedicalIllustration = () => {
  return (
    <svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg" className="animate-float">
      {/* Background circles */}
      <circle cx="250" cy="250" r="200" fill="#0d6efd" fillOpacity="0.05" />
      <circle cx="250" cy="250" r="150" fill="#0d6efd" fillOpacity="0.1" />
      
      {/* Stethoscope */}
      <path d="M150 150 C 150 300, 350 300, 350 150" fill="none" stroke="#0d6efd" strokeWidth="12" strokeLinecap="round" />
      <circle cx="150" cy="140" r="25" fill="#1a1a2e" />
      <circle cx="350" cy="140" r="25" fill="#1a1a2e" />
      <path d="M250 275 L 250 350" stroke="#0d6efd" strokeWidth="12" strokeLinecap="round" />
      <circle cx="250" cy="380" r="40" fill="#1a1a2e" />
      <circle cx="250" cy="380" r="25" fill="#f8f9fa" />
      
      {/* Cross symbol */}
      <rect x="380" y="80" width="60" height="20" rx="5" fill="#dc3545" transform="rotate(15 410 90)" />
      <rect x="400" y="60" width="20" height="60" rx="5" fill="#dc3545" transform="rotate(15 410 90)" />
      
      {/* Heart beat line */}
      <path d="M50 420 L 100 420 L 120 380 L 150 460 L 180 420 L 230 420" fill="none" stroke="#198754" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      
      {/* Plus signs */}
      <text x="80" y="120" fontSize="60" fill="#0d6efd" opacity="0.2" fontWeight="bold">+</text>
      <text x="400" y="400" fontSize="40" fill="#0d6efd" opacity="0.2" fontWeight="bold">+</text>
    </svg>
  );
};

export default MedicalIllustration;
