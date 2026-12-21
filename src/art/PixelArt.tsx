/**
 * Renders 16×16 pixel art from a character map.
 * '#' = body (currentColor), 'o' = equipment (accent), anything else = empty.
 */
export default function PixelArt({
  rows,
  size = 40,
  className = '',
}: {
  rows: readonly string[]
  size?: number
  className?: string
}) {
  const body: Array<[number, number]> = []
  const gear: Array<[number, number]> = []
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '#') body.push([x, y])
      else if (c === 'o') gear.push([x, y])
    }),
  )
  return (
    <svg
      className={`pixel-art ${className}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <g fill="currentColor">
        {body.map(([x, y]) => (
          <rect key={`b${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
      </g>
      <g className="pixel-art-gear">
        {gear.map(([x, y]) => (
          <rect key={`g${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
      </g>
    </svg>
  )
}
