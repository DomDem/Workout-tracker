/** Square-capped 2 px line icons of the "Železo" identity (no rounded ends, no emoji). */

const STROKES = {
  barbell: 'M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8',
  chart: 'M4 20h16M6 16v-4M11 16V8M16 16V4',
  calendar: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4',
  sliders: 'M4 6h9M17 6h3M15 4v4M4 12h3M11 12h9M9 10v4M4 18h11M19 18h1M17 16v4',
  plus: 'M12 4v16M4 12h16',
  check: 'M4 12l5 5L20 6',
  left: 'M15 4l-8 8 8 8',
  right: 'M9 4l8 8-8 8',
  close: 'M6 6l12 12M18 6L6 18',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  grip: 'M4 8h16M4 12h16M4 16h16',
  alert: 'M12 3L2 21h20zM12 10v5M12 17v2',
  share: 'M12 3v12M7 8l5-5 5 5M5 11v10h14V11',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
} as const

const FILLS = {
  play: 'M7 4l13 8-13 8z',
  more: 'M3 10h4v4H3zM10 10h4v4h-4zM17 10h4v4h-4z',
} as const

export type GlyphName = keyof typeof STROKES | keyof typeof FILLS

export default function Glyph({
  name,
  size = 24,
  className = '',
}: {
  name: GlyphName
  size?: number
  className?: string
}) {
  const fill = name in FILLS ? FILLS[name as keyof typeof FILLS] : undefined
  return (
    <svg
      className={`glyph ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      {fill ? (
        <path d={fill} fill="currentColor" />
      ) : (
        <path
          d={STROKES[name as keyof typeof STROKES]}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      )}
    </svg>
  )
}
