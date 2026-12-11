import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ApiClientContext } from '../apiClientContext'
import { fetchInvestorProfile } from '../investorProfileApi'
import { Alert, AlertDescription, AlertTitle } from './ui/alert'
import { isProfileEmpty } from './emptyProfileAlertUtils'

const DISMISSAL_KEY = 'investor_profile_alert_dismissed'

export function EmptyProfileAlert() {
  const apiClient = useContext(ApiClientContext)
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem(DISMISSAL_KEY) === 'true'
  })
  const [isEmpty, setIsEmpty] = useState(false)

  useEffect(() => {
    if (!apiClient) return

    let isMounted = true

    function checkProfile() {
      if (!apiClient) return
      fetchInvestorProfile(apiClient)
        .then(({ profile }) => {
          if (!isMounted) return
          setIsEmpty(isProfileEmpty(profile))
        })
        .catch(() => {
          // Ignore network errors for background alert check
        })
    }

    checkProfile()

    const handleUpdate = () => checkProfile()
    window.addEventListener('investor-profile-updated', handleUpdate)

    return () => {
      isMounted = false
      window.removeEventListener('investor-profile-updated', handleUpdate)
    }
  }, [apiClient])

  if (dismissed || !isEmpty) {
    return null
  }

  function handleDismiss() {
    localStorage.setItem(DISMISSAL_KEY, 'true')
    setDismissed(true)
  }

  return (
    <Alert variant="info" role="status" className="mb-4 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <AlertTitle className="text-sm font-medium">
            Personalize your AI Journal Analysis
          </AlertTitle>
          <AlertDescription className="text-xs text-text-muted">
            You haven't set up your Personal Investor Profile yet.{' '}
            <Link
              to="/workspace/settings/profile"
              className="font-semibold underline text-text-link hover:text-text-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Set up your profile
            </Link>{' '}
            so the AI can provide personalized feedback grounded in your strategy.
          </AlertDescription>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss alert"
          className="text-feedback-info-text text-sm font-semibold px-2 py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          ✕
        </button>
      </div>
    </Alert>
  )
}
