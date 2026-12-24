/** Cairn's own mark: nine stones, one on three on five. The top one is cream on dark, as in public/favicon.svg. They are written from the lowest left one up, in the order in which they are laid */
export function Mark({ className }: { className?: string }) {
  const row = (y: number, xs: number[], c: string) => xs.map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.25" fill={c} />);
  return <svg className={className} viewBox="0 8 48 32" aria-hidden="true">{row(35, [5, 14.5, 24, 33.5, 43], "#a8553c")}{row(24, [14.5, 24, 33.5], "#d97757")}{row(13, [24], "#f6e3d3")}</svg>;
}
