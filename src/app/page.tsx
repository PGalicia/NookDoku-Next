import { UI_STATES, type UiState } from '@/components/dev/uiStateFixtures'
import NookDoku from '@/components/NookDoku'

/** ?uiState=empty|loading|error|worst previews a screen state, in development only. */
function previewState(value: string | string[] | undefined): UiState | null {
  if (process.env.NODE_ENV !== 'development' || typeof value !== 'string') {
    return null
  }
  return UI_STATES.find((state) => state === value) ?? null
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  // Read the query only in development, so the production page stays static
  if (process.env.NODE_ENV !== 'development') {
    return <NookDoku uiState={null} />
  }
  const { uiState } = await searchParams
  return <NookDoku uiState={previewState(uiState)} />
}
