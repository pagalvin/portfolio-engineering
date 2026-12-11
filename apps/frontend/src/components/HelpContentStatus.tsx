import type { HelpResponseMetadata, HelpStatusResponse } from '../helpTypes'
import { Alert, AlertDescription } from './ui/alert'

interface HelpContentStatusProps {
  metadata?: HelpResponseMetadata
  status?: HelpStatusResponse
}

export function HelpContentStatus({ metadata, status }: HelpContentStatusProps) {
  const freshness = metadata?.freshness ?? status?.freshness
  const source = metadata?.source ?? status?.source
  if (freshness === 'fresh' && source === 'cache') return null

  const message =
    source === 'bundled'
      ? 'Help content could not be refreshed. Showing compatible bundled guidance.'
      : freshness === 'stale'
        ? 'Help content may be out of date.'
        : 'Help content availability is limited.'

  return (
    <Alert variant="warning" role="status" className="rounded-md p-3 text-sm">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

export function helpContentStatusMessage(
  metadata?: HelpResponseMetadata,
  status?: HelpStatusResponse,
): string | null {
  const freshness = metadata?.freshness ?? status?.freshness
  const source = metadata?.source ?? status?.source
  if (freshness === 'fresh' && source === 'cache') return null
  return source === 'bundled'
    ? 'Help content could not be refreshed. Showing compatible bundled guidance.'
    : freshness === 'stale'
      ? 'Help content may be out of date.'
      : 'Help content availability is limited.'
}
