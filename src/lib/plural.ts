/** Slovak plural: plural(1, 'cvik', 'cviky', 'cvikov') → "1 cvik", 3 → "3 cviky", 5 → "5 cvikov". */
export function plural(n: number, one: string, few: string, many: string): string {
  const word = n === 1 ? one : n >= 2 && n <= 4 ? few : many
  return `${n} ${word}`
}
