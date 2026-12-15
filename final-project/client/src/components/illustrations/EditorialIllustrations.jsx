import React from 'react';

export const ClarityLogo = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="29" fill="var(--surface-paper)" stroke="var(--accent-primary)" strokeWidth="2.5" />
    <path
      d="M16 23C22 20 27.5 21 32 25C36.5 21 42 20 48 23V43C42 40 36.5 41 32 45C27.5 41 22 40 16 43V23Z"
      fill="var(--soft-sage)"
      stroke="var(--text-primary)"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M32 25V45" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
    <circle cx="43.5" cy="38.5" r="7.5" fill="var(--surface-paper)" stroke="var(--accent-warm)" strokeWidth="2.4" />
    <path d="M49 44L54 49" stroke="var(--accent-warm)" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

export const WelcomeNookIllustration = ({ className = '' }) => (
  <svg
    viewBox="0 0 560 480"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Warm editorial reading nook with an arched window, potted plants, books, steaming mug, and curled cat"
  >
    <defs>
      <linearGradient id="nookBackdrop" x1="0" y1="0" x2="0" y2="480" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="var(--soft-sage)" stopOpacity="0.45" />
        <stop offset="100%" stopColor="var(--soft-sand)" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id="nookSunlight" x1="280" y1="50" x2="220" y2="390" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>

    <rect width="560" height="480" rx="32" fill="url(#nookBackdrop)" />

    {/* Arched window */}
    <path
      d="M150 302V165C150 93.203 208.203 35 280 35C351.797 35 410 93.203 410 165V302H150Z"
      fill="var(--surface-paper)"
      stroke="var(--text-primary)"
      strokeWidth="3"
    />
    <path
      d="M156 300C192 256 238 244 282 258C330 272 372 246 406 230V300H156Z"
      fill="var(--soft-sage)"
      opacity="0.7"
    />
    <circle cx="332" cy="108" r="24" fill="var(--soft-sand)" />
    <path d="M280 36V302" stroke="var(--text-primary)" strokeWidth="2.4" />
    <path d="M150 186H410" stroke="var(--text-primary)" strokeWidth="2.4" />
    <path d="M134 302H426" stroke="var(--text-primary)" strokeWidth="5" strokeLinecap="round" />

    {/* Soft sunlight beam */}
    <polygon points="154,150 406,150 475,382 95,382" fill="url(#nookSunlight)" />

    {/* Reading table */}
    <path d="M56 382H504" stroke="var(--text-primary)" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="74" y="384" width="412" height="22" rx="8" fill="var(--soft-sand)" />

    {/* Stacked books on left */}
    <rect x="90" y="354" width="114" height="26" rx="6" fill="var(--accent-primary)" />
    <line x1="106" y1="367" x2="188" y2="367" stroke="var(--warm-ivory)" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    <rect x="102" y="328" width="96" height="26" rx="6" fill="var(--accent-warm)" />
    <rect x="116" y="306" width="76" height="22" rx="5" fill="var(--deep-forest)" />

    {/* Friendly cat curled beside the window */}
    <g transform="translate(110, 268)">
      <path
        d="M16 38C4 38 -2 28 2 16C6 4 20 2 32 10C44 0 60 6 68 18C74 28 66 38 48 38H16Z"
        fill="var(--surface-paper)"
        stroke="var(--text-primary)"
        strokeWidth="2.4"
      />
      <circle cx="22" cy="16" r="14" fill="var(--surface-paper)" stroke="var(--text-primary)" strokeWidth="2.4" />
      <path d="M12 6L14 -6L22 3" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 3L31 -6L33 6" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M15 16C17 18 19 18 21 16M25 16C27 18 29 18 31 16" stroke="var(--text-primary)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M64 31C80 31 88 22 82 14" stroke="var(--text-primary)" strokeWidth="2.6" strokeLinecap="round" />
    </g>

    {/* Open notebook & pen */}
    <path
      d="M226 330C258 316 286 320 310 335C334 320 362 316 394 330V378C362 365 334 367 310 380C286 367 258 365 226 378V330Z"
      fill="var(--surface-paper)"
      stroke="var(--text-primary)"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <line x1="310" y1="335" x2="310" y2="380" stroke="var(--accent-primary)" strokeWidth="2" />
    <path d="M245 344H292M245 356H288M328 344H374M328 356H368" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

    {/* Steaming mug */}
    <path
      d="M416 340H454V366C454 374.284 447.284 380 439 380H431C422.716 380 416 374.284 416 366V340Z"
      fill="var(--accent-warm)"
      stroke="var(--text-primary)"
      strokeWidth="2.2"
    />
    <path d="M454 346C464 346 467 362 454 366" stroke="var(--text-primary)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M428 329C424 319 434 312 430 302" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" />
    <path d="M442 327C438 317 448 310 444 300" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

    {/* Trailing botanical plant on windowsill */}
    <path d="M362 270H398L392 302H368L362 270Z" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="2" />
    <path d="M380 270C378 242 362 222 348 214C366 218 380 236 382 260" fill="var(--accent-primary)" />
    <path d="M380 270C384 240 400 218 416 210C408 232 394 252 382 268" fill="var(--accent-primary)" />
    <path d="M380 270C374 236 380 206 386 190C392 208 390 238 382 268" fill="var(--deep-forest)" />
    <circle cx="352" cy="232" r="5.5" fill="var(--soft-sand)" stroke="var(--accent-warm)" strokeWidth="1.8" />
    <circle cx="408" cy="226" r="5" fill="#FFFFFF" stroke="var(--accent-warm)" strokeWidth="1.8" />
  </svg>
);

export const AuthCornerIllustration = ({ className = '' }) => (
  <svg
    viewBox="0 0 460 520"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Cozy reading armchair beside an arched window with a lamp, books, plants, and cat"
  >
    <rect width="460" height="520" rx="28" fill="var(--soft-sage)" fillOpacity="0.45" />

    {/* Window */}
    <path
      d="M135 268V154C135 101.533 177.533 59 230 59C282.467 59 325 101.533 325 154V268H135Z"
      fill="var(--surface-paper)"
      stroke="var(--text-primary)"
      strokeWidth="2.8"
    />
    <path d="M230 59V268" stroke="var(--text-primary)" strokeWidth="2.2" />
    <path d="M135 168H325" stroke="var(--text-primary)" strokeWidth="2.2" />
    <circle cx="272" cy="116" r="18" fill="var(--soft-sand)" />

    {/* Warm reading lamp */}
    <path d="M362 195L388 238H336L362 195Z" fill="var(--soft-sand)" stroke="var(--text-primary)" strokeWidth="2.2" strokeLinejoin="round" />
    <line x1="362" y1="238" x2="362" y2="395" stroke="var(--text-primary)" strokeWidth="3" />
    <line x1="338" y1="395" x2="386" y2="395" stroke="var(--text-primary)" strokeWidth="4" strokeLinecap="round" />

    {/* Cozy armchair */}
    <path
      d="M116 322C116 286 144 260 180 260H252C288 260 316 286 316 322V382H116V322Z"
      fill="var(--accent-primary)"
      stroke="var(--text-primary)"
      strokeWidth="2.6"
    />
    <rect x="98" y="330" width="32" height="62" rx="14" fill="var(--soft-sand)" stroke="var(--text-primary)" strokeWidth="2.4" />
    <rect x="302" y="330" width="32" height="62" rx="14" fill="var(--soft-sand)" stroke="var(--text-primary)" strokeWidth="2.4" />
    <rect x="128" y="354" width="176" height="32" rx="10" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="2.4" />
    <line x1="138" y1="392" x2="132" y2="424" stroke="var(--text-primary)" strokeWidth="4" strokeLinecap="round" />
    <line x1="294" y1="392" x2="300" y2="424" stroke="var(--text-primary)" strokeWidth="4" strokeLinecap="round" />

    {/* Cat peeking on armchair */}
    <g transform="translate(178, 304)">
      <ellipse cx="36" cy="30" rx="26" ry="18" fill="var(--surface-paper)" stroke="var(--text-primary)" strokeWidth="2.2" />
      <circle cx="24" cy="18" r="13" fill="var(--surface-paper)" stroke="var(--text-primary)" strokeWidth="2.2" />
      <path d="M14 8L16 -3L23 6" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M26 6L33 -3L34 8" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="20" cy="17" r="1.8" fill="var(--text-primary)" />
      <circle cx="29" cy="17" r="1.8" fill="var(--text-primary)" />
    </g>

    {/* Floor plant & stacked books */}
    <path d="M62 372H94L88 424H68L62 372Z" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="2.2" />
    <path d="M78 372C72 340 52 320 40 314C56 320 72 338 76 364" fill="var(--accent-primary)" />
    <path d="M78 372C82 336 98 312 112 306C104 328 92 350 80 370" fill="var(--deep-forest)" />
    <line x1="46" y1="424" x2="414" y2="424" stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const EmptyDeskIllustration = ({ className = '' }) => (
  <svg
    viewBox="0 0 280 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="140" cy="148" rx="108" ry="14" fill="var(--soft-sage)" opacity="0.6" />
    <path
      d="M72 96C98 84 122 88 140 100C158 88 182 84 208 96V138C182 128 158 130 140 142C122 130 98 128 72 138V96Z"
      fill="var(--surface-paper)"
      stroke="var(--text-primary)"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <line x1="140" y1="100" x2="140" y2="142" stroke="var(--accent-primary)" strokeWidth="2" />
    <path d="M88 108H124M88 119H120M156 108H192M156 119H188" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    <path d="M214 114H238V130C238 136 234 140 226 140C218 140 214 136 214 130V114Z" fill="var(--accent-warm)" stroke="var(--text-primary)" strokeWidth="2" />
    <path d="M222 104C219 96 226 92 224 84" stroke="var(--accent-primary)" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M44 114H66L62 140H48L44 114Z" fill="var(--soft-sand)" stroke="var(--text-primary)" strokeWidth="2" />
    <path d="M55 114C55 96 44 82 34 78C46 80 56 94 56 108" fill="var(--accent-primary)" />
    <path d="M55 114C58 94 68 80 78 76C72 90 64 104 56 114" fill="var(--deep-forest)" />
  </svg>
);
