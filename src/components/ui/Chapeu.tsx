/** Chapéu de couro (Modo Rodeio). Desenhado para encaixar sobre o selo NN. */
export function Chapeu({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 30" className={className} aria-hidden="true">
      {/* copa */}
      <path d="M18 20 C18 8 22 3 27 5 C30 6 34 6 37 5 C42 3 46 8 46 20 Z" fill="#7A4A1F" />
      <path d="M32 6 C31 10 31 15 32 19" stroke="#5A3414" strokeWidth="1.5" fill="none" />
      {/* faixa */}
      <path d="M18.5 16 L45.5 16 L45.8 20 L18.2 20 Z" fill="#E3241B" />
      {/* aba */}
      <path d="M2 18 C10 24 22 25 32 25 C42 25 54 24 62 18 C58 26 46 29 32 29 C18 29 6 26 2 18 Z" fill="#8A5A2B" />
      <path d="M2 18 C10 24 22 25 32 25 C42 25 54 24 62 18" stroke="#5A3414" strokeWidth="1.2" fill="none" />
    </svg>
  )
}
