import {
  CalendarX,
  DoorOpen,
  Mic,
  Music,
  CircleDot,
  Flag,
  Languages,
  Moon,
  MousePointerClick,
  Radio,
  ShieldAlert,
  Siren,
  Sofa,
  Stamp,
  Target,
  TerminalSquare,
  Timer,
  Tv,
  Video,
  Wind,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react'

/** Ícones referenciados por nome nos arquivos de configuração. */
const ICONES: Record<string, LucideIcon> = {
  CalendarX,
  DoorOpen,
  Mic,
  Music,
  CircleDot,
  Flag,
  Languages,
  Moon,
  MousePointerClick,
  Radio,
  ShieldAlert,
  Siren,
  Sofa,
  Stamp,
  Target,
  TerminalSquare,
  Timer,
  Tv,
  Video,
  Wind,
}

export function Icone({ nome, className, strokeWidth = 1.75 }: { nome?: string; className?: string; strokeWidth?: number }) {
  const C = (nome && ICONES[nome]) || HelpCircle
  return <C className={className} strokeWidth={strokeWidth} aria-hidden="true" />
}
