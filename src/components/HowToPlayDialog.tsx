'use client'

import ChancePips from '@/components/ChancePips'
import Dialog from '@/components/Dialog'
import DoubleBadge from '@/components/DoubleBadge'
import { LockIcon } from '@/components/icons'

function ExampleCell({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex size-16 shrink-0 items-center justify-center rounded-md border border-hairline ${className}`}
    >
      {children}
    </span>
  )
}

const SCORING = [
  { when: 'First try', normal: 30, double: 60 },
  { when: 'Second try', normal: 20, double: 40 },
  { when: 'Third try', normal: 10, double: 20 },
]

/** The rules: how to fill the grid, what the squares mean, scoring and hints. */
export default function HowToPlayDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} layout="sheet" eyebrow="The rules" title="How to play">
      <div className="flex flex-col gap-5 text-base leading-relaxed">
        <p className="text-lg text-ink">Fill all 9 squares with villagers who fit both their row and their column.</p>

        <ul className="list-disc space-y-1.5 pl-5">
          <li>Rows are a species (Cat, Wolf…) or a game the villager appears in.</li>
          <li>Columns are a personality (Lazy, Peppy…) or a gender.</li>
          <li>Tap a square, type a villager’s name and pick them from the list.</li>
          <li>Each square has 3 chances. A wrong guess costs one; at 0 the square locks.</li>
          <li>Each villager can be used once per grid.</li>
        </ul>

        <section aria-labelledby="htp-squares">
          <h3 id="htp-squares" className="mb-2 text-base font-bold text-ink">
            Reading the squares
          </h3>
          <ul className="flex flex-col gap-3">
            <li className="flex items-center gap-3">
              <ExampleCell className="bg-surface-card">
                <ChancePips left={2} className="absolute bottom-2" />
              </ExampleCell>
              <span>Open. The dots are chances left: 2 here.</span>
            </li>
            <li className="flex items-center gap-3">
              <ExampleCell className="bg-accent-soft">
                <DoubleBadge className="absolute left-1 top-1" />
                <ChancePips left={3} className="absolute bottom-2" />
              </ExampleCell>
              <span>
                <strong className="font-semibold text-ink">2× square:</strong> only one villager fits, so it scores double.
              </span>
            </li>
            <li className="flex items-center gap-3">
              <ExampleCell className="bg-hatch">
                <LockIcon className="size-5 text-mute" />
              </ExampleCell>
              <span>Locked: nobody fits, or the square ran out of chances.</span>
            </li>
          </ul>
        </section>

        <section aria-labelledby="htp-scoring">
          <h3 id="htp-scoring" className="mb-2 text-base font-bold text-ink">
            Scoring
          </h3>
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-hairline text-mute">
                <th scope="col" className="py-1.5 font-semibold">Answered on</th>
                <th scope="col" className="py-1.5 text-right font-semibold">Square</th>
                <th scope="col" className="py-1.5 text-right font-semibold">2× square</th>
              </tr>
            </thead>
            <tbody>
              {SCORING.map((row) => (
                <tr key={row.when} className="border-b border-hairline-soft">
                  <td className="py-1.5 text-ink">{row.when}</td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{row.normal}</td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{row.double}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm">The game ends when every square is answered or locked.</p>
        </section>

        <section aria-labelledby="htp-hints">
          <h3 id="htp-hints" className="mb-2 text-base font-bold text-ink">
            Hints
          </h3>
          <p>
            Hints cost one chance each and are offered only while a square has at least 2 chances, so a hint never
            locks it. <strong className="font-semibold text-ink">Show possible villagers</strong> shows a picture of
            every villager who fits. After that, <strong className="font-semibold text-ink">Show name hint</strong>{' '}
            adds their first letters (A-- for Ace).
          </p>
        </section>

        <p className="rounded-md bg-info-soft px-3 py-2.5 text-sm text-ink">
          Every visit deals a new grid. Use <strong className="font-semibold">New game</strong> to deal another.
        </p>
      </div>
    </Dialog>
  )
}
