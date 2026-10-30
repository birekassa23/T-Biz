import type { SVGProps } from 'react'
import { Monitor, Piano, Guitar, GraduationCap } from 'lucide-react'

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string
  className?: string
}

/**
 * Authentic Ethiopian Kirar (ክራር) Vector Icon
 * Traditional 5-to-6 string bowl-lyre chordophone instrument from Ethiopian culture.
 * Styled to perfectly match lucide-react line aesthetics.
 */
export function KirarIcon({ size = 20, className = '', ...props }: IconProps) {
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
      {...props}
    >
      {/* Top Crossbar / Yoke */}
      <path d="M3 4h18" />
      {/* Tuning Pegs */}
      <path d="M6 2v2M9 2v2M12 2v2M15 2v2M18 2v2" strokeWidth="2.2" />
      {/* Wooden Side Arms (Angled outwards) */}
      <path d="M4.5 4l3 8.5M19.5 4l-3 8.5" />
      {/* Resonator Bowl Body (Skin-covered soundbox) */}
      <path d="M7 12.5c-1.3 1.2-2 2.8-2 4.5 0 3.6 3.1 6 7 6s7-2.4 7-6c0-1.7-.7-3.3-2-4.5H7z" />
      {/* Bridge on Resonator */}
      <path d="M10 19h4" strokeWidth="2.5" />
      {/* 5 Traditional Kirar Strings */}
      <path d="M6 4l4.5 15M9 4l2 15M12 4v15M15 4l-2 15M18 4l-4.5 15" strokeWidth="1.2" opacity="0.9" />
    </svg>
  )
}

export { Monitor, Piano, Guitar, GraduationCap }

export type CourseType = 'computer' | 'keyboard' | 'guitar' | 'kirar' | 'general' | string

export function getCourseIconComponent(course?: CourseType): typeof Monitor | typeof Piano | typeof Guitar | typeof KirarIcon | typeof GraduationCap {
  if (course === 'computer') return Monitor
  if (course === 'keyboard') return Piano
  if (course === 'guitar') return Guitar
  if (course === 'kirar') return KirarIcon
  return GraduationCap
}

export function renderCourseIcon(course?: CourseType, size = 14, customClassName?: string) {
  if (course === 'computer') {
    return <Monitor size={size} className={customClassName ?? 'text-blue-600 dark:text-blue-400 shrink-0'} />
  }
  if (course === 'keyboard') {
    return <Piano size={size} className={customClassName ?? 'text-purple-600 dark:text-purple-400 shrink-0'} />
  }
  if (course === 'guitar') {
    return <Guitar size={size} className={customClassName ?? 'text-amber-600 dark:text-amber-400 shrink-0'} />
  }
  if (course === 'kirar') {
    return <KirarIcon size={size} className={customClassName ?? 'text-rose-600 dark:text-rose-400 shrink-0'} />
  }
  return <GraduationCap size={size} className={customClassName ?? 'text-blue-600 dark:text-blue-400 shrink-0'} />
}
