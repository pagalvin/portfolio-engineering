import type { InvestorProfileRecord } from '../investorProfileApi'

export function isProfileEmpty(profile: InvestorProfileRecord | null): boolean {
  if (!profile) return true

  const hasName = Boolean(profile.preferredName && profile.preferredName.trim().length > 0)
  const hasExp = Boolean(profile.experienceLevel)
  const hasContext = Boolean(profile.portfolioContext && profile.portfolioContext.length > 0)
  const hasObj = Boolean(profile.primaryObjective)
  const hasStrategies = Boolean(profile.strategyPresets && profile.strategyPresets.length > 0)
  const hasCustomDesc = Boolean(profile.customStrategyDescription && profile.customStrategyDescription.trim().length > 0)
  const hasAiContext = Boolean(profile.freeformAiContext && profile.freeformAiContext.trim().length > 0)

  return !(hasName || hasExp || hasContext || hasObj || hasStrategies || hasCustomDesc || hasAiContext)
}
