export function getUpdatedUsage(user) {
  const now = new Date();
  const resetInterval = 30 * 24 * 60 * 60 * 1000; // 30 days
  
  let lastReset = new Date(user.lastResetDate || user.subscriptionDate || user.createdAt || now);
  let searchesUsed = user.searchesUsed || 0;
  
  let updated = false;
  while (now.getTime() - lastReset.getTime() >= resetInterval) {
    lastReset = new Date(lastReset.getTime() + resetInterval);
    searchesUsed = 0;
    updated = true;
  }
  
  const nextResetDate = new Date(lastReset.getTime() + resetInterval);
  
  let maxSearches = 3;
  if (user.plan === 'plus') maxSearches = 10;
  if (user.plan === 'pro') maxSearches = 20;

  return {
    searchesUsed,
    lastResetDate: lastReset,
    nextResetDate,
    maxSearches,
    updated
  };
}

export function stripPremiumReportData(data, plan) {
  if (!data || typeof data !== 'object') return data;
  if (plan === 'pro') return data; // Pro plan gets everything
  
  const clean = JSON.parse(JSON.stringify(data)); // deep clone
  
  // Free plan gets: Overview, Market Size (no SWOT, no Actionable Insights)
  if (plan === 'free') {
    // Keep top-level overview keys
    const overviewKeys = [
      'businessName', 'ideaTitle', 'summary', 'viabilityScore', 'overview',
      'problemSeverity', 'innovationLevel', 'executionDifficulty', 'timeToRevenue',
      'industry', 'analysisDate', 'dataConfidence', '_id', 'createdAt'
    ];
    Object.keys(clean).forEach(k => {
      if (!overviewKeys.includes(k) && k !== 'freeMetrics' && k !== 'tier1') {
        delete clean[k];
      }
    });

    // Clean freeMetrics (keep only marketSize)
    if (clean.freeMetrics) {
      const fm = clean.freeMetrics;
      Object.keys(fm).forEach(k => {
        if (k !== 'marketSize') delete fm[k];
      });
    }

    // Clean tier1 (keep only marketAnalysis)
    if (clean.tier1) {
      const t1 = clean.tier1;
      Object.keys(t1).forEach(k => {
        if (k !== 'marketAnalysis') delete t1[k];
      });
    }

    // Strip SWOT and Actionable Insights (Verdict, Recommendations) from anywhere if present
    if (clean.swot) delete clean.swot;
    if (clean.verdict) delete clean.verdict;
    if (clean.recommendations) delete clean.recommendations;
    if (clean.tier3) {
      delete clean.tier3.swot;
      delete clean.tier3.verdict;
      delete clean.tier3.recommendations;
    }
  }
  
  // Plus plan gets: Overview, Market Size, Segments, Pricing, Projections (no SWOT, no Actionable Insights, no Competition, no Profitability, no Risks, no Action Plan)
  if (plan === 'plus') {
    // Clean freeMetrics (strip profitMargins, profitYield, economicsBreakdown)
    if (clean.freeMetrics) {
      delete clean.freeMetrics.profitMargins;
      delete clean.freeMetrics.profitYield;
      delete clean.freeMetrics.economicsBreakdown;
    }
    
    // Clean tier1 (strip execution, competitiveGiants)
    if (clean.tier1) {
      delete clean.tier1.execution;
      delete clean.tier1.competitiveGiants;
    }
    
    // Clean tier2 (keep consumerSegments, pricingStrategy, strip riskAnalysis)
    if (clean.tier2) {
      delete clean.tier2.riskAnalysis;
    }
    
    // Clean tier3 (keep revenueProjections, growthOpportunities, strip competitorStrengthsWeaknesses, actionPlan, swot, verdict, recommendations)
    if (clean.tier3) {
      delete clean.tier3.competitorStrengthsWeaknesses;
      delete clean.tier3.actionPlan;
      delete clean.tier3.swot;
      delete clean.tier3.verdict;
      delete clean.tier3.recommendations;
    }
    
    if (clean.swot) delete clean.swot;
    if (clean.verdict) delete clean.verdict;
    if (clean.recommendations) delete clean.recommendations;
  }
  
  return clean;
}
