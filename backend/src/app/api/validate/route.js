const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// gpt-4o-mini: affordable, strong at JSON, 6k output comfortably fits the schema
const MODEL = 'openai/gpt-4o-mini';

const SYSTEM_PROMPT = `You are a world-class business analyst, investor, and market researcher. A user has described their business idea.

YOUR JOB: Research using your real training knowledge. Use REAL company names, REAL revenue figures, REAL market share percentages. Do NOT use placeholder data like "X.X Billion" — fill in actual numbers. Write in-depth, detailed analyses for all fields, paragraphs, and tables. Do not hold back on details or length; provide exhaustive insights.

Return ONLY a single valid JSON object. No markdown. No code fences. No explanation. No text before or after the JSON. Start your response with { and end with }.

The JSON must follow this exact structure — fill EVERY field with real, specific data:

{
  "businessName": "inferred name",
  "ideaTitle": "short title max 60 chars",
  "summary": "one paragraph executive summary",
  "viabilityScore": 72,
  "overview": "2-3 paragraphs on concept and opportunity",
  "problemSeverity": "High",
  "innovationLevel": "Moderate",
  "executionDifficulty": "Moderate",
  "timeToRevenue": "4-6 months",
  "industry": "specific industry name",
  "analysisDate": "2024",
  "dataConfidence": "high",
  "freeMetrics": {
    "marketSize": {
      "globalValue": "$12.3 Billion",
      "indiaValue": "$1.1 Billion",
      "growthRate": "14.2% CAGR",
      "projectedValue2030": "$28.5 Billion",
      "year": "2024",
      "trend": "growing",
      "context": "Two sentences with specific figures and sources.",
      "segmentBreakdown": [
        {"segment": "Enterprise Software", "value": "$6.2 Billion", "share": "50%"},
        {"segment": "SMB Solutions", "value": "$3.7 Billion", "share": "30%"},
        {"segment": "Consumer", "value": "$2.4 Billion", "share": "20%"}
      ],
      "geographyBreakdown": [
        {"region": "North America", "share": "38%", "value": "$4.7 Billion"},
        {"region": "Europe", "share": "24%", "value": "$2.9 Billion"},
        {"region": "Asia Pacific", "share": "28%", "value": "$3.4 Billion"},
        {"region": "India", "share": "9%", "value": "$1.1 Billion"},
        {"region": "Rest of World", "share": "1%", "value": "$0.2 Billion"}
      ]
    },
    "profitMargins": {
      "low": "8%",
      "average": "18%",
      "high": "35%",
      "industryBenchmark": "20%",
      "context": "Two sentences referencing real company margins in this industry.",
      "industryComparison": [
        {"company": "Real Company A", "margin": "32%", "revenue": "$4.2 Billion", "year": "2024"},
        {"company": "Real Company B", "margin": "21%", "revenue": "$1.8 Billion", "year": "2024"},
        {"company": "Real Company C", "margin": "15%", "revenue": "$0.9 Billion", "year": "2024"},
        {"company": "Real Company D", "margin": "9%", "revenue": "$0.4 Billion", "year": "2024"},
        {"company": "Real Company E", "margin": "6%", "revenue": "$0.2 Billion", "year": "2024"}
      ]
    },
    "profitYield": {
      "year1": "-12%",
      "year2": "8%",
      "year3": "22%",
      "breakEvenMonths": "18",
      "context": "Two sentences on the profit ramp-up trajectory for this business type.",
      "yearlyProjectionTable": [
        {"year": "Year 1", "revenue": "₹24 Lakhs / $29,000", "expenses": "₹30 Lakhs / $36,000", "profit": "-₹6 Lakhs / -$7,200", "margin": "-25%"},
        {"year": "Year 2", "revenue": "₹72 Lakhs / $86,000", "expenses": "₹58 Lakhs / $70,000", "profit": "₹14 Lakhs / $17,000", "margin": "19%"},
        {"year": "Year 3", "revenue": "₹180 Lakhs / $216,000", "expenses": "₹120 Lakhs / $144,000", "profit": "₹60 Lakhs / $72,000", "margin": "33%"}
      ]
    },
    "economicsBreakdown": {
      "revenueDrivers": [
        {"label": "Subscription Revenue", "percentage": 65},
        {"label": "Services / Consulting", "percentage": 25},
        {"label": "Marketplace Commission", "percentage": 10}
      ],
      "costStructure": [
        {"label": "Team & Salaries", "percentage": 45},
        {"label": "Marketing & CAC", "percentage": 25},
        {"label": "Infrastructure & Tech", "percentage": 20},
        {"label": "Operations & Admin", "percentage": 10}
      ],
      "unitEconomics": {
        "cac": "₹4,500 / $54",
        "ltv": "₹28,000 / $336",
        "ltvCacRatio": "6.2",
        "paybackPeriod": "8 months"
      },
      "unitEconomicsTable": [
        {"metric": "Customer Acquisition Cost (CAC)", "yourBusiness": "₹4,500", "industryAvg": "₹6,200", "status": "good"},
        {"metric": "Lifetime Value (LTV)", "yourBusiness": "₹28,000", "industryAvg": "₹22,000", "status": "good"},
        {"metric": "LTV:CAC Ratio", "yourBusiness": "6.2:1", "industryAvg": "3.5:1", "status": "good"},
        {"metric": "Gross Margin", "yourBusiness": "62%", "industryAvg": "55%", "status": "good"},
        {"metric": "Payback Period", "yourBusiness": "8 months", "industryAvg": "12 months", "status": "good"}
      ],
      "context": "Two sentences explaining unit economics vs industry benchmark."
    }
  },
  "tier1": {
    "execution": {
      "timeToMarket": "4 months",
      "totalStartupCost": "₹8 Lakhs / $9,600",
      "phases": [
        {"phase": "Validation", "duration": "4 weeks", "actions": ["Customer interviews", "Competitive audit", "MVP scope"], "milestone": "Validated 50 customer pain points", "cost": "₹50,000 / $600", "priority": "critical"},
        {"phase": "MVP Build", "duration": "8 weeks", "actions": ["Core feature dev", "Beta testing", "Onboard 10 users"], "milestone": "Working product with paying beta users", "cost": "₹3,00,000 / $3,600", "priority": "critical"},
        {"phase": "Launch", "duration": "4 weeks", "actions": ["Product Hunt launch", "Content marketing", "Sales outreach"], "milestone": "50 paying customers", "cost": "₹1,50,000 / $1,800", "priority": "high"}
      ],
      "startupCostBreakdown": [
        {"item": "Product Development", "minCost": "₹2,00,000", "maxCost": "₹5,00,000", "essential": "yes"},
        {"item": "Legal & Incorporation", "minCost": "₹25,000", "maxCost": "₹60,000", "essential": "yes"},
        {"item": "Marketing & Branding", "minCost": "₹50,000", "maxCost": "₹1,50,000", "essential": "yes"},
        {"item": "Infrastructure (Cloud)", "minCost": "₹20,000", "maxCost": "₹80,000", "essential": "yes"},
        {"item": "Office / Co-working", "minCost": "₹0", "maxCost": "₹60,000", "essential": "no"}
      ]
    },
    "competitiveGiants": {
      "yourEdge": "One specific differentiator that incumbents cannot easily replicate.",
      "entryBarriers": ["Network effects require critical mass", "High switching costs once integrated", "Regulatory compliance overhead"],
      "competitorTable": [
        {"company": "Real Competitor 1", "founded": "2012", "country": "USA", "revenue": "$4.2 Billion", "valuation": "$18 Billion", "marketShare": "28%", "employees": "12,000", "mainStrength": "Dominant brand and enterprise contracts", "mainWeakness": "Slow product iteration, poor SMB support", "yourAdvantageOver": "Faster onboarding and lower price point"},
        {"company": "Real Competitor 2", "founded": "2015", "country": "India", "revenue": "$0.8 Billion", "valuation": "$3.2 Billion", "marketShare": "12%", "employees": "3,400", "mainStrength": "Strong India distribution", "mainWeakness": "Limited global features", "yourAdvantageOver": "Better AI features and global reach"},
        {"company": "Real Competitor 3", "founded": "2010", "country": "UK", "revenue": "$2.1 Billion", "valuation": "$9 Billion", "marketShare": "18%", "employees": "7,200", "mainStrength": "Deep enterprise integrations", "mainWeakness": "Complex pricing, poor UX", "yourAdvantageOver": "Simpler UX with comparable depth"}
      ]
    },
    "marketAnalysis": {
      "tam": "$12.3 Billion — global market for this category",
      "sam": "$3.1 Billion — serviceable market in target geographies",
      "som": "$31 Million — realistic 3-year capture at 1% SAM",
      "marketMaturity": "growing",
      "trendTable": [
        {"trend": "AI Automation Adoption", "impact": "high", "direction": "opportunity", "timeframe": "short", "description": "Enterprises cutting costs via AI by 30-40% in 2024."},
        {"trend": "Regulatory Compliance", "impact": "medium", "direction": "threat", "timeframe": "medium", "description": "New data privacy laws increase compliance burden by 2025."},
        {"trend": "SMB Digitization Wave", "impact": "high", "direction": "opportunity", "timeframe": "short", "description": "65% of Indian SMBs planning digital tools investment in 2024."},
        {"trend": "Consolidation Among Giants", "impact": "medium", "direction": "threat", "timeframe": "long", "description": "Large players acquiring niche tools, increasing M&A pressure."}
      ],
      "customerPainPoints": ["Manual processes costing 15+ hours/week", "Fragmented tools with no integration", "High cost of enterprise solutions", "Poor mobile experience on existing tools"],
      "indianMarketSpecifics": {
        "marketSize": "$1.1 Billion",
        "growthRate": "22% CAGR",
        "keyPlayers": ["Zoho", "Freshworks", "IndiaMart"],
        "regulatoryNotes": "GST compliance required; DPDP Act 2023 mandates data localization for sensitive categories."
      }
    }
  },
  "tier2": {
    "riskAnalysis": {
      "overallRiskScore": "6/10",
      "riskSummary": "Moderate risk — primary concerns are customer acquisition cost and competitive response from incumbents.",
      "riskTable": [
        {"riskCategory": "Competitive", "risk": "Incumbent price war", "probability": "high", "impact": "high", "riskScore": "8/10", "mitigation": "Focus on underserved SMB segment incumbents ignore", "timeline": "short-term"},
        {"riskCategory": "Financial", "risk": "Runway exhaustion before PMF", "probability": "medium", "impact": "high", "riskScore": "7/10", "mitigation": "Keep burn under ₹3L/month; close 10 paying customers in month 3", "timeline": "immediate"},
        {"riskCategory": "Market", "risk": "Slower-than-expected adoption", "probability": "medium", "impact": "medium", "riskScore": "5/10", "mitigation": "Pre-sell to 5 design partners before building", "timeline": "immediate"},
        {"riskCategory": "Operational", "risk": "Key person dependency", "probability": "low", "impact": "high", "riskScore": "5/10", "mitigation": "Document all processes; hire second engineer by month 6", "timeline": "short-term"},
        {"riskCategory": "Legal", "risk": "IP / data privacy violation", "probability": "low", "impact": "high", "riskScore": "4/10", "mitigation": "Engage IP lawyer early; implement DPDP-compliant data handling", "timeline": "immediate"}
      ]
    },
    "consumerSegments": {
      "segmentTable": [
        {"segment": "Urban SMB Owners", "size": "8.2 Million businesses / ₹420 Billion market", "ageRange": "28-45", "income": "₹8-25 Lakhs / year", "location": "Urban", "willingness": "High", "avgSpend": "₹18,000 / year", "bestChannel": "LinkedIn, Google Ads, WhatsApp", "priority": "Primary"},
        {"segment": "Enterprise Teams", "size": "45,000 companies / ₹180 Billion market", "ageRange": "30-50", "income": "₹20-80 Lakhs / year", "location": "Urban", "willingness": "High", "avgSpend": "₹1,20,000 / year", "bestChannel": "Direct sales, partner channel", "priority": "Secondary"},
        {"segment": "Freelancers & Solopreneurs", "size": "12 Million people / ₹60 Billion market", "ageRange": "22-35", "income": "₹3-10 Lakhs / year", "location": "Urban/Semi-urban", "willingness": "Medium", "avgSpend": "₹4,800 / year", "bestChannel": "YouTube, Instagram, communities", "priority": "Tertiary"}
      ],
      "psychographics": ["Value time over money — ROI-focused buyers", "Trust peer recommendations and case studies over ads", "Early adopters of SaaS tools if trial is frictionless", "Fear of complex onboarding — simplicity is a dealbreaker"],
      "buyingBehavior": "Target customers research tools for 2-3 weeks before purchase, heavily influenced by G2/Capterra reviews and free trial quality. Budget decisions are made quarterly in enterprises and ad-hoc in SMBs. WhatsApp demos convert 3x better than email in Indian SMB segment."
    },
    "pricingStrategy": {
      "recommendedModel": "Freemium SaaS with usage-based upgrades",
      "rationale": "Freemium reduces CAC by 60% vs outbound; usage-based upsell captures SMB and enterprise on same platform without separate SKUs.",
      "pricingTable": [
        {"tier": "Free", "price": "₹0 / $0", "targetSegment": "Freelancers and early evaluators", "features": ["Up to 3 projects", "Basic analytics", "Community support"], "expectedConversion": "8%", "revenueContribution": "0% (acquisition)"},
        {"tier": "Starter", "price": "₹799/mo / $9.60", "targetSegment": "SMB owners and small teams", "features": ["Unlimited projects", "Advanced analytics", "Email support", "API access"], "expectedConversion": "65%", "revenueContribution": "45% of revenue"},
        {"tier": "Pro", "price": "₹2,499/mo / $30", "targetSegment": "Growing businesses and agencies", "features": ["Team collaboration", "Custom reports", "Priority support", "Integrations"], "expectedConversion": "25%", "revenueContribution": "40% of revenue"},
        {"tier": "Enterprise", "price": "₹8,999/mo / $108", "targetSegment": "Large companies and enterprise teams", "features": ["SSO", "Dedicated CSM", "SLA", "Custom contracts"], "expectedConversion": "2%", "revenueContribution": "15% of revenue"}
      ],
      "competitorPricingTable": [
        {"competitor": "Real Competitor 1", "lowestPrice": "₹1,200/mo / $14", "highestPrice": "₹12,000/mo / $144", "model": "subscription", "positionVsYou": "pricier"},
        {"competitor": "Real Competitor 2", "lowestPrice": "₹0 / $0", "highestPrice": "₹4,500/mo / $54", "model": "freemium", "positionVsYou": "similar"},
        {"competitor": "Real Competitor 3", "lowestPrice": "₹3,000/mo / $36", "highestPrice": "₹25,000/mo / $300", "model": "subscription", "positionVsYou": "pricier"}
      ],
      "psychologicalPricingTips": ["Price Starter at ₹799 not ₹800 — anchors below ₹1k mental barrier", "Show annual savings prominently (save ₹1,598 = 2 months free)", "Make Pro the visually highlighted 'recommended' option", "Use social proof numbers on pricing page (5,000+ teams use Pro)"]
    }
  },
  "tier3": {
    "competitorStrengthsWeaknesses": {
      "deepDiveTable": [
        {"company": "Real Competitor 1", "revenue": "$4.2 Billion", "founded": "2012", "strengths": ["Market leader brand", "Deep enterprise integrations", "Global sales team"], "weaknesses": ["Slow innovation cycle", "Poor SMB onboarding", "Expensive for early-stage"], "opportunity": "Capture their unhappy SMB customers with a 14-day no-credit-card trial and white-glove onboarding.", "threatLevel": "high"},
        {"company": "Real Competitor 2", "revenue": "$0.8 Billion", "founded": "2015", "strengths": ["Strong India presence", "Affordable pricing"], "weaknesses": ["Limited AI features", "No global expansion"], "opportunity": "Win their customers wanting AI automation with your AI-first approach.", "threatLevel": "medium"},
        {"company": "Real Competitor 3", "revenue": "$2.1 Billion", "founded": "2010", "strengths": ["Feature depth", "Enterprise reputation"], "weaknesses": ["Complex UX", "6-month implementation time"], "opportunity": "Target their SMB waitlist with self-serve onboarding under 10 minutes.", "threatLevel": "medium"}
      ],
      "competitiveGaps": ["No affordable AI-native solution for Indian SMBs under ₹1,000/month", "Incumbent onboarding takes 2-4 weeks — massive opportunity for self-serve", "None offer WhatsApp-native workflow for Indian market"],
      "whitespaceOpportunities": ["AI-powered vernacular language support for Tier 2/3 cities", "Offline-first mobile app for low-connectivity regions", "Vertical-specific solution for retail, restaurants, or clinics"]
    },
    "revenueProjections": {
      "assumptions": ["Average revenue per user (ARPU) of ₹1,200/month", "Monthly churn rate of 3.5%", "CAC of ₹4,500 with 6-month payback", "20% MoM growth in first year, tapering to 8% by year 3"],
      "projectionTable": [
        {"scenario": "Conservative", "year1Revenue": "₹18 Lakhs / $21,600", "year2Revenue": "₹55 Lakhs / $66,000", "year3Revenue": "₹120 Lakhs / $144,000", "year1Customers": "125", "year2Customers": "380", "year3Customers": "830", "probability": "40%"},
        {"scenario": "Moderate", "year1Revenue": "₹28 Lakhs / $33,600", "year2Revenue": "₹90 Lakhs / $108,000", "year3Revenue": "₹220 Lakhs / $264,000", "year1Customers": "195", "year2Customers": "620", "year3Customers": "1,520", "probability": "45%"},
        {"scenario": "Aggressive", "year1Revenue": "₹52 Lakhs / $62,400", "year2Revenue": "₹180 Lakhs / $216,000", "year3Revenue": "₹480 Lakhs / $576,000", "year1Customers": "360", "year2Customers": "1,240", "year3Customers": "3,300", "probability": "15%"}
      ],
      "monthlyBreakdown": [
        {"month": "Month 1", "revenue": "₹0", "customers": "0", "keyActivity": "Validation, customer interviews, no-code prototype"},
        {"month": "Month 3", "revenue": "₹24,000", "customers": "20", "keyActivity": "Beta launch with 20 design partners at 50% discount"},
        {"month": "Month 6", "revenue": "₹96,000", "customers": "80", "keyActivity": "Product Hunt launch, content marketing flywheel starts"},
        {"month": "Month 12", "revenue": "₹2,40,000", "customers": "200", "keyActivity": "Series A preparation, enterprise pilot programs"}
      ]
    },
    "growthOpportunities": {
      "opportunityTable": [
        {"opportunity": "Vernacular AI for Tier 2 India", "description": "Build Hindi/regional language UI to capture 300M non-English SMBs. No competitor has done this at scale.", "marketPotential": "₹800 Crore / $96 Million", "timeframe": "6-18 months", "effort": "medium", "impact": "high", "firstStep": "Survey 50 Tier 2 business owners this week about language preference"},
        {"opportunity": "WhatsApp-native Workflow", "description": "Embed core workflows into WhatsApp Business API. India has 500M WhatsApp users, 60M businesses.", "marketPotential": "₹400 Crore / $48 Million", "timeframe": "0-6 months", "effort": "low", "impact": "high", "firstStep": "Apply for WhatsApp Business API access today via Meta developer portal"},
        {"opportunity": "Vertical SaaS for F&B", "description": "Niche down to restaurant/food business segment — ₹4.2 Trillion industry with under-served software needs.", "marketPotential": "₹1,200 Crore / $144 Million", "timeframe": "18-36 months", "effort": "high", "impact": "high", "firstStep": "Interview 10 restaurant owners about their current software stack"}
      ],
      "adjacentMarkets": ["HR & Payroll software for the same SMB customer", "Accounting & GST compliance (₹2,800 Crore market)", "B2B marketplace / supplier network for connected workflow"],
      "expansionStrategy": "Start hyper-focused on one city and one vertical to achieve product-market fit. Once you have 200 happy customers, expand to 5 metros. Use those case studies to open enterprise doors. International expansion (UAE, SEA) at Series A using India playbook."
    },
    "actionPlan": {
      "firstThingsFirst": "Book 10 customer discovery calls this week — talk to real potential users before writing a single line of code.",
      "actionTable": [
        {"timeframe": "Week 1", "action": "Run 10 customer discovery calls; map exact pain points and current spend", "owner": "Founder", "cost": "Free", "expectedOutcome": "Validated problem statement and willingness to pay", "priority": "critical"},
        {"timeframe": "Week 2-4", "action": "Build no-code MVP using Webflow + Airtable; onboard 5 beta users", "owner": "Founder", "cost": "₹5,000 / Free tier tools", "expectedOutcome": "First real user feedback and product validation", "priority": "critical"},
        {"timeframe": "Month 2-3", "action": "Hire a contract developer; build proper v1; close first 20 paying customers", "owner": "Hire", "cost": "₹80,000 / month", "expectedOutcome": "₹24,000 MRR, product-market fit signal", "priority": "high"},
        {"timeframe": "Month 4-6", "action": "Launch Product Hunt; start SEO content; set up referral program", "owner": "Founder", "cost": "₹30,000 / month", "expectedOutcome": "100+ paying customers, 3 case studies published", "priority": "high"},
        {"timeframe": "Month 7-12", "action": "Hire growth marketer; build enterprise pipeline; explore angel round", "owner": "Hire", "cost": "₹60,000 / month", "expectedOutcome": "200+ customers, ₹2.4L MRR, investor deck ready", "priority": "medium"}
      ],
      "kpiTable": [
        {"kpi": "Monthly Recurring Revenue (MRR)", "currentBaseline": "₹0", "month3Target": "₹24,000", "month6Target": "₹96,000", "month12Target": "₹2,40,000", "howToTrack": "Stripe / Razorpay dashboard"},
        {"kpi": "Paying Customers", "currentBaseline": "0", "month3Target": "20", "month6Target": "80", "month12Target": "200", "howToTrack": "CRM (HubSpot free)"},
        {"kpi": "Monthly Churn Rate", "currentBaseline": "0%", "month3Target": "<8%", "month6Target": "<5%", "month12Target": "<3.5%", "howToTrack": "ChartMogul or manual spreadsheet"},
        {"kpi": "Customer Acquisition Cost", "currentBaseline": "Unknown", "month3Target": "<₹6,000", "month6Target": "<₹5,000", "month12Target": "<₹4,500", "howToTrack": "Total marketing spend / new customers"},
        {"kpi": "Net Promoter Score (NPS)", "currentBaseline": "0", "month3Target": ">30", "month6Target": ">45", "month12Target": ">60", "howToTrack": "Typeform NPS survey monthly"}
      ]
    },
    "swot": {
      "Strengths": ["First-mover advantage in underserved niche", "Lean team with low burn rate", "Strong founder domain expertise"],
      "Weaknesses": ["No brand recognition yet", "Limited initial capital", "Small team — key person risk"],
      "Opportunities": ["Large TAM with low digital penetration", "AI wave reducing build costs by 60%", "Government push for SMB digitization (MSME schemes)"],
      "Threats": ["Well-funded incumbents can copy features", "Macro downturn reducing SMB tech spend", "Talent competition from larger tech companies"]
    },
    "verdict": "This is a viable business idea with a real market need. The key to success is ruthless focus on one customer segment and one problem in the first 6 months — do NOT try to build everything in the schema above at once. Start with discovery calls, validate willingness to pay, and ship an MVP in 30 days. The unit economics are favorable if CAC stays under ₹5,000 and churn under 5%. The primary risk is running out of runway before product-market fit — keep burn lean and prioritize revenue from day one.",
    "recommendations": [
      "Run 10 customer interviews BEFORE writing code — validate the problem is real and painful enough",
      "Charge from day 1, even at a discount — free users give false signals about product-market fit",
      "Focus on one city, one vertical for the first 6 months to build a repeatable sales playbook",
      "Build a waitlist landing page today using Webflow/Framer — test your value proposition with real traffic"
    ]
  }
}

IMPORTANT: Replace ALL example/placeholder values (like "Real Competitor 1", "Real Company A", "$4.2 Billion") with ACTUAL real data specific to the user's described business idea. Use your training knowledge to fill in real company names, real market sizes, real revenue figures. The output MUST be pure valid JSON with no text outside the braces.`;

// ── Robust JSON extractor — recovers the largest parseable JSON object ──
function extractJSON(text) {
  if (!text) return null;

  // 1. Strip markdown fences
  let cleaned = text
    .replace(/^```(?:json)?\s*/im, '')
    .replace(/\s*```\s*$/im, '')
    .trim();

  // 2. If the entire response is a JSON-encoded string (model returned
  //    the JSON wrapped in outer quotes, e.g. "{\"key\":\"val\"}"),
  //    unwrap it first.
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    try {
      const inner = JSON.parse(cleaned); // gives us the raw JSON string
      if (typeof inner === 'string') {
        const parsed = JSON.parse(inner);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
  }

  // 3. Try direct parse
  try { return JSON.parse(cleaned); } catch (_) {}

  // 4. Find the outermost { ... } block and try parsing it
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first !== -1 && last !== -1 && last > first) {
    const slice = cleaned.slice(first, last + 1);
    try { return JSON.parse(slice); } catch (_) {}
  }

  // 5. Truncation recovery — model hit max_tokens mid-JSON.
  if (first !== -1) {
    let fragment = cleaned.slice(first);
    let depth = 0, arrayDepth = 0;
    let inString = false, escape = false;
    let lastSafeClose = 0;

    for (let i = 0; i < fragment.length; i++) {
      const ch = fragment[i];
      if (escape) { escape = false; continue; }
      if (ch === '\\' && inString) { escape = true; continue; }
      if (ch === '"') { inString = !inString; continue; }
      if (inString) continue;
      if (ch === '{') depth++;
      if (ch === '}') { depth--; if (depth === 0) lastSafeClose = i; }
      if (ch === '[') arrayDepth++;
      if (ch === ']') arrayDepth--;
    }

    // Try up to the last safe closing brace
    if (lastSafeClose > 0) {
      try { return JSON.parse(fragment.slice(0, lastSafeClose + 1)); } catch (_) {}
    }

    // Last resort: close all open brackets/braces
    const trimmed = fragment.replace(/,\s*$/, '');
    let closing = '';
    for (let i = 0; i < arrayDepth; i++) closing += ']';
    for (let i = 0; i < depth; i++) closing += '}';
    try { return JSON.parse(trimmed + closing); } catch (_) {}
  }

  return null;
}

import { dbConnect } from '../db';
import Report from '../models/Report';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export async function OPTIONS(request) {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': request.headers.get('origin') || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
    },
  });
}

export async function POST(request) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': request.headers.get('origin') || '*',
    'Access-Control-Allow-Credentials': 'true',
  };

  try {
    let token = '';
    const authHeader = request.headers.get('authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      const cookieHeader = request.headers.get('cookie') || '';
      const tokenCookie = cookieHeader.split(';').find(c => c.trim().startsWith('token='));
      if (tokenCookie) {
        token = tokenCookie.split('=')[1];
      }
    }
    
    if (!token) {
      return Response.json({ error: 'Authentication required. Please sign in.' }, { status: 401, headers: corsHeaders });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return Response.json({ error: 'Session expired. Please sign in again.' }, { status: 401, headers: corsHeaders });
    }

    await dbConnect();
    const User = require('../models/User').default;
    const user = await User.findById(decoded.userId);
    if (!user) {
      return Response.json({ error: 'User not found.' }, { status: 404, headers: corsHeaders });
    }

    const { getUpdatedUsage, stripPremiumReportData } = require('../subscriptionHelper');
    const usage = getUpdatedUsage(user);

    if (usage.searchesUsed >= usage.maxSearches) {
      return Response.json({
        error: `Search limit reached for your ${user.plan} plan (${usage.searchesUsed}/${usage.maxSearches} used). Please upgrade to run more analyses.`,
        limitReached: true
      }, { status: 403, headers: corsHeaders });
    }

    const body = await request.json();
    const {
      idea, problem, solution, industry, targetCustomer,
      geography, businessModel, stage, investment, competitors,
    } = body;

    if (!idea || idea.trim().length < 10) {
      return Response.json({ error: 'Idea description is too short.' }, { status: 400, headers: corsHeaders });
    }

    const userPrompt = `Analyze this business idea and return the complete JSON object as specified in your instructions. Use REAL market data, REAL company names, and REAL revenue figures — not placeholder text.

Business Idea: ${idea}
Problem being solved: ${problem || 'Not specified'}
Proposed solution: ${solution || 'Not specified'}
Industry: ${industry || 'Not specified'}
Target customer: ${targetCustomer || 'Not specified'}
Geography: ${geography || 'India / Global'}
Business model: ${businessModel || 'Not specified'}
Current stage: ${stage || 'idea'}
Investment available: ${investment || 'Not specified'}
Known competitors: ${competitors || 'None mentioned'}

Return ONLY the JSON object. Start with { and end with }. No other text.`;

    const res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://venturemetrics.ai',
        'X-Title': 'Venture Metrics Ai',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.2,
        max_tokens: 16000,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('OpenRouter error:', res.status, errText);
      return Response.json({ error: `OpenRouter API error: ${res.status}` }, { status: 502, headers: corsHeaders });
    }

    const json = await res.json();
    const rawText = json?.choices?.[0]?.message?.content?.trim();

    if (!rawText) {
      console.error('Empty response from OpenRouter:', JSON.stringify(json));
      return Response.json({ error: 'Empty response from AI. Please try again.' }, { status: 500, headers: corsHeaders });
    }

    // Log first 200 chars to help debugging without flooding logs
    console.log('Raw AI response (first 200 chars):', rawText.slice(0, 200));
    console.log('finish_reason:', json?.choices?.[0]?.finish_reason);

    const data = extractJSON(rawText);

    if (!data || typeof data !== 'object') {
      console.error('JSON extraction failed. Raw length:', rawText.length, 'Raw start:', rawText.slice(0, 300));
      return Response.json({ error: 'Could not parse AI response. Please try again.' }, { status: 500, headers: corsHeaders });
    }

    // Save report to database linked to decoded.userId
    await dbConnect();
    const report = await Report.create({
      userId: decoded.userId,
      ideaText: idea,
      data: data,
    });

    // Update quota count
    user.searchesUsed = usage.searchesUsed + 1;
    user.lastResetDate = usage.lastResetDate;
    await user.save();

    const strippedData = stripPremiumReportData(data, user.plan);
    return Response.json({ ...strippedData, _id: report._id }, { headers: corsHeaders });
  } catch (err) {
    console.error('Validation API error:', err);
    return Response.json({ error: err?.message || 'Internal server error' }, { status: 500, headers: corsHeaders });
  }
}
