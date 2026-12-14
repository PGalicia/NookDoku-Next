import { CHANCES_PER_CELL } from '@/lib/game/scoring'

/** Three dots: filled for chances left, hollow for chances used. Decorative; text carries the meaning. */
export default function ChancePips({ left, className = '' }: { left: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-center gap-1 ${className}`}>
      {Array.from({ length: CHANCES_PER_CELL }, (_, i) => (
        <span
          key={i}
          className={`size-2 rounded-full ${i < left ? 'bg-ink' : 'border-[1.5px] border-stone bg-transparent'}`}
        />
      ))}
    </span>
  )
}
