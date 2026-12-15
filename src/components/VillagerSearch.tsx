'use client'

import { useId, useMemo, useRef, useState } from 'react'

import { SearchIcon } from '@/components/icons'
import { searchVillagers, splitOnMatch, type Suggestion } from '@/lib/game/search'

import type { Villager } from '@/types/villager'

/** Rows shown at once; the list scrolls for more. */
const MAX_SHOWN = 50

type VillagerSearchProps = {
  villagers: readonly Villager[]
  usedIds: ReadonlySet<string>
  onPick: (suggestion: Suggestion) => void
}

/**
 * Type-ahead villager search (WAI-ARIA combobox with a listbox). Arrow keys move the
 * highlight, Enter picks it, a click picks a row. Used villagers are never suggested.
 */
export default function VillagerSearch({ villagers, usedIds, onPick }: VillagerSearchProps) {
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const listId = `${id}-list`
  const optionId = (i: number) => `${id}-opt-${i}`

  const query = text.trim()
  const suggestions = useMemo(
    () => (query ? searchVillagers(villagers, query, usedIds) : []),
    [villagers, query, usedIds],
  )
  const shown = suggestions.slice(0, MAX_SHOWN)
  const activeIndex = Math.min(active, Math.max(shown.length - 1, 0))
  const expanded = query.length > 0 && shown.length > 0

  function move(to: number) {
    const next = Math.max(0, Math.min(to, shown.length - 1))
    setActive(next)
    document.getElementById(optionId(next))?.scrollIntoView?.({ block: 'nearest' })
  }

  function pick(index: number) {
    const suggestion = shown[index]
    if (!suggestion) {
      return
    }
    setText('')
    setActive(0)
    onPick(suggestion)
    inputRef.current?.focus()
  }

  let status = ''
  if (query && shown.length === 0) {
    status = `No villager named “${query}”. Villagers already in the grid are left out.`
  } else if (query) {
    status = `${suggestions.length} ${suggestions.length === 1 ? 'villager matches' : 'villagers match'}`
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        Villager name
      </label>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-mute" />
        <input
          ref={inputRef}
          id={id}
          name="villager"
          type="text"
          role="combobox"
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          autoFocus
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded ? optionId(activeIndex) : undefined}
          aria-describedby={`${id}-status`}
          placeholder="Start typing, e.g. Raymond"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setActive(0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              move(activeIndex + 1)
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              move(activeIndex - 1)
            } else if (event.key === 'Enter') {
              event.preventDefault()
              pick(activeIndex)
            }
          }}
          className="h-11 w-full rounded-md border border-control-border bg-surface-card pl-10 pr-3 text-base text-ink placeholder:text-mute focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
        />
      </div>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label="Matching villagers"
        hidden={!expanded}
        className="mt-2 max-h-64 overflow-y-auto rounded-md border border-hairline bg-surface-card"
      >
        {shown.map((suggestion, i) => {
          const isActive = i === activeIndex
          return (
            <li
              key={suggestion.key}
              id={optionId(i)}
              role="option"
              aria-selected={isActive}
              onMouseMove={() => setActive(i)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(i)}
              className={
                'flex min-h-11 cursor-pointer items-center border-l-[3px] px-3 text-base font-semibold text-ink ' +
                (i > 0 ? 'border-t border-t-hairline-soft ' : '') +
                (isActive ? 'border-l-primary bg-primary-soft' : 'border-l-transparent')
              }
            >
              <span className="truncate">
                {splitOnMatch(suggestion.label, query).map((part, j) =>
                  part.isMatch ? (
                    <span key={j} className="underline decoration-2 underline-offset-2">
                      {part.text}
                    </span>
                  ) : (
                    <span key={j}>{part.text}</span>
                  ),
                )}
              </span>
            </li>
          )
        })}
      </ul>

      <p id={`${id}-status`} role="status" className={status ? 'mt-2 text-[13px] text-mute' : 'sr-only'}>
        {status}
      </p>
    </div>
  )
}
