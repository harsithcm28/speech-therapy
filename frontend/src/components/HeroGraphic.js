import React from "react";

const HeroGraphic = () => {
  return (
    <svg
      width="400"
      height="400"
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Gradient Circle */}
      <defs>
        <radialGradient id="grad1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>

        <linearGradient id="lineGrad" x1="0" y1="0" x2="400" y2="400">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>
      </defs>

      {/* Main Circle */}
      <circle cx="200" cy="200" r="90" fill="url(#grad1)" />

      {/* Floating Shape */}
      <rect
        x="150"
        y="120"
        width="80"
        height="80"
        rx="20"
        fill="white"
        opacity="0.8"
      />

      {/* Abstract Wire Line */}
      <path
        d="M50 300 C150 100, 250 350, 350 150"
        stroke="url(#lineGrad)"
        strokeWidth="4"
        fill="none"
      />

      {/* Glow Effect */}
      <circle cx="200" cy="200" r="110" fill="#a78bfa" opacity="0.2" />
    </svg>
  );
};

export default HeroGraphic;