export default function PregnantIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 400 500"
      className={className}
      role="img"
      aria-label="Illustration de profil d'une femme enceinte, son ventre rond bien visible"
    >
      {/* Blob de fond organique */}
      <ellipse cx="210" cy="280" rx="185" ry="185" fill="var(--color-blush-100)" />
      <ellipse cx="235" cy="260" rx="150" ry="150" fill="var(--color-blush-200)" opacity="0.5" />

      {/* Décor flottant */}
      <g opacity="0.85">
        <path d="M50 140 c-6-10 -20-10 -20 2 c0 10 20 22 20 22 s20-12 20-22 c0-12-14-12-20-2z" fill="var(--color-rose-300)" />
        <circle cx="352" cy="150" r="6" fill="var(--color-rose-400)" />
        <circle cx="367" cy="175" r="3.5" fill="var(--color-rose-300)" />
        <path d="M336 400 c-4-7 -14-7 -14 1 c0 7 14 15 14 15 s14-8 14-15 c0-8-10-8-14-1z" fill="var(--color-rose-300)" />
      </g>

      {/* Jambe / pied suggéré */}
      <path d="M175 460 C172 470 172 480 178 486 L206 486 C210 478 208 468 202 462 Z" fill="#7A4B32" />

      {/* Corps de profil, robe, avec le ventre qui ressort nettement à droite */}
      <path
        d="M195 185
           C165 190 150 210 148 245
           C146 290 150 340 158 385
           C162 415 160 445 158 468
           L245 468
           C250 438 246 410 238 400
           C270 392 306 350 302 300
           C299 258 278 220 250 198
           C235 188 215 183 195 185 Z"
        fill="var(--color-rose-400)"
      />

      {/* Ventre dégagé (peau), le point focal */}
      <ellipse cx="262" cy="300" rx="52" ry="66" fill="#8B5A3C" transform="rotate(8 262 300)" />
      {/* Reflet de volume */}
      <ellipse cx="245" cy="265" rx="12" ry="24" fill="#FFFFFF" opacity="0.18" transform="rotate(-10 245 265)" />
      {/* Nombril */}
      <ellipse cx="268" cy="275" rx="4" ry="5.5" fill="#5C3A22" />
      {/* Petit cœur sur le ventre */}
      <path
        d="M262 320
           c-11-11 -27-3 -27 8
           c0 11 17 21 27 27
           c10-6 27-16 27-27
           c0-11 -16-19 -27-8 Z"
        fill="var(--color-rose-500)"
        opacity="0.9"
      />

      {/* Bras: avant-bras posé sur le haut du ventre */}
      <path
        d="M232 205 C220 215 214 235 222 252 C238 258 258 250 264 236 C260 220 248 208 232 205 Z"
        fill="#7A4B32"
      />
      <circle cx="270" cy="238" r="16" fill="#8B5A3C" />

      {/* Cou */}
      <path d="M198 150 L226 150 L228 190 L196 190 Z" fill="#8B5A3C" />

      {/* Cheveux, chignon à l'arrière */}
      <circle cx="168" cy="98" r="50" fill="#2B1B12" />
      <circle cx="130" cy="70" r="20" fill="#2B1B12" />

      {/* Tête de profil */}
      <path
        d="M172 55
           C205 50 232 62 244 90
           C248 100 246 108 240 112
           C244 118 242 126 236 130
           C238 138 232 144 224 146
           C216 156 202 160 190 158
           C168 155 152 138 150 110
           C148 88 155 65 172 55 Z"
        fill="#8B5A3C"
      />

      {/* Frange / racine des cheveux sur le devant */}
      <path
        d="M172 55 C190 48 210 50 222 60 C210 58 195 60 185 68 C178 62 174 58 172 55 Z"
        fill="#2B1B12"
      />

      {/* Oeil, sourcil, lèvres (profil) */}
      <ellipse cx="215" cy="92" rx="4.5" ry="5.5" fill="#2B1B12" />
      <path d="M204 80 Q214 75 224 80" stroke="#2B1B12" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M228 118 Q234 122 230 127" stroke="#3A2114" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="203" cy="103" rx="7" ry="5" fill="var(--color-rose-300)" opacity="0.5" />

      {/* Boucle d'oreille */}
      <circle cx="184" cy="118" r="4" fill="var(--color-rose-300)" />
    </svg>
  );
}
