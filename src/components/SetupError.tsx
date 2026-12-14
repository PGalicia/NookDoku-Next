import Button from '@/components/Button'
import { AlertIcon, RefreshIcon } from '@/components/icons'

/** Shown when the game could not be dealt (for example the villager data failed to load). */
export default function SetupError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-lg border border-hairline bg-surface-card px-6 py-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-danger-soft">
        <AlertIcon className="size-6 text-danger" />
      </span>
      <h2 className="text-xl font-bold text-ink">We couldn’t set up the game</h2>
      <p className="text-base">
        The villager list didn’t load, so there’s no grid to play yet. Your saved stats are safe. Check your
        connection and try again.
      </p>
      <Button variant="primary" onClick={onRetry} className="mt-1">
        <RefreshIcon className="size-4" />
        Retry
      </Button>
    </div>
  )
}
