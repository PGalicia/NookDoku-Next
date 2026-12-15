import { StarIcon } from '@/components/icons'

/** Yellow "2×" badge for cells only one villager fits (worth double points). */
export default function DoubleBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full border border-ink bg-accent px-1.5 py-px text-xs font-bold leading-4 text-on-accent ${className}`}
    >
      <StarIcon className="size-3 fill-current" strokeWidth={1.5} />
      2×
    </span>
  )
}
