/** Placeholder shaped like the board while the game is dealt. */
export default function BoardSkeleton() {
  const bar = 'block rounded-sm bg-hairline motion-safe:animate-pulse'
  return (
    <div aria-hidden="true" className="grid grid-cols-[minmax(0,22%)_minmax(0,1fr)] sm:grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)]">
      <div />
      <div className="grid grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 px-1 pb-2">
            <span className={`${bar} h-3 w-14`} />
            <span className={`${bar} h-4 w-16`} />
          </div>
        ))}
      </div>
      <div className="grid grid-rows-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center justify-center gap-1.5 pr-2 sm:items-end">
            <span className={`${bar} h-3 w-12`} />
            <span className={`${bar} h-4 w-16`} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-hairline bg-hairline">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="flex aspect-square items-end justify-center bg-surface-card pb-2">
            <span className="block h-2 w-8 rounded-full bg-hairline-soft motion-safe:animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}
