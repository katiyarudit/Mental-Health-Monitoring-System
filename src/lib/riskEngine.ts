import type { RiskLevelType } from '@/models';

export const CONTRIBUTING_FACTOR_THRESHOLD = 7;

export const DOMAIN_LABELS: Record<string, string> = {
  mood: 'low mood / emotional distress',
  sleep: 'sleep difficulty',
  safety: 'safety concern',
  social_support: 'social withdrawal / low support',
  legal_anxiety: 'legal anxiety',
};

const RISK_THRESHOLDS: Array<[number, RiskLevelType]> = [
  [12, 'stable'],
  [24, 'moderate'],
  [37, 'high'],
  [50, 'critical'],
];

export interface DomainScoreInput {
  domain: string;
  score: number;
}

export interface BaselineRiskResult {
  rawScore: number;
  riskScore: number;
  wellbeingScore: number;
  riskLevel: RiskLevelType;
  contributingFactors: string[];
}

export function evaluateBaselineRisk(domainScores: DomainScoreInput[]): BaselineRiskResult {
  const rawScore = domainScores.reduce((sum, ds) => sum + ds.score, 0);
  const maxPossible = domainScores.length * 10;

  let wellbeingScore = 100;
  let riskScore = 0;

  if (maxPossible > 0) {
    wellbeingScore = Math.round(((maxPossible - rawScore) / maxPossible) * 100);
    riskScore = Math.round((rawScore / maxPossible) * 100);
  }

  wellbeingScore = Math.max(0, Math.min(100, wellbeingScore));
  riskScore = Math.max(0, Math.min(100, riskScore));

  let riskLevel: RiskLevelType = 'critical';
  for (const [threshold, level] of RISK_THRESHOLDS) {
    if (rawScore <= threshold) {
      riskLevel = level;
      break;
    }
  }

  const contributingFactors = [...domainScores]
    .sort((a, b) => b.score - a.score)
    .filter((ds) => ds.score >= CONTRIBUTING_FACTOR_THRESHOLD)
    .map((ds) => DOMAIN_LABELS[ds.domain] || ds.domain);

  return {
    rawScore,
    riskScore,
    wellbeingScore,
    riskLevel,
    contributingFactors,
  };
}

export interface TemporalObservationInput {
  timestamp: Date;
  riskScore: number;
  riskLevel: string;
}

export interface TemporalAnalysisResult {
  latest_score: number | null;
  previous_score: number | null;
  delta: number;
  trajectory: 'IMPROVING' | 'STABLE' | 'WORSENING';
  trend_strength: 'NONE' | 'MODERATE' | 'STRONG';
  observations: number;
  data_quality: 'GOOD' | 'MODERATE' | 'STALE' | 'POOR';
  early_warning_status: 'elevated' | 'watch' | 'normal';
  slope_per_day: number;
  persistence: boolean;
  explanation: string;
  history: Array<{
    timestamp: string;
    risk_score: number;
    risk_level: string;
  }>;
}

export function analyzeTemporal(
  observations: TemporalObservationInput[],
  now: Date = new Date()
): TemporalAnalysisResult {
  const sorted = [...observations].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  const count = sorted.length;

  const latest = count > 0 ? sorted[count - 1].riskScore : null;
  const previous = count > 1 ? sorted[count - 2].riskScore : null;
  const delta = latest !== null && previous !== null ? latest - previous : 0;

  let trajectory: TemporalAnalysisResult['trajectory'] = 'STABLE';
  let trendStrength: TemporalAnalysisResult['trend_strength'] = 'NONE';

  if (count >= 2) {
    if (delta > 10) {
      trajectory = 'WORSENING';
      trendStrength = 'STRONG';
    } else if (delta > 0) {
      trajectory = 'WORSENING';
      trendStrength = 'MODERATE';
    } else if (delta < -10) {
      trajectory = 'IMPROVING';
      trendStrength = 'STRONG';
    } else if (delta < 0) {
      trajectory = 'IMPROVING';
      trendStrength = 'MODERATE';
    }
  }

  let dataQuality: TemporalAnalysisResult['data_quality'] = 'POOR';
  if (count > 0) {
    const latestTs = sorted[count - 1].timestamp;
    const daysSinceLast = Math.floor((now.getTime() - latestTs.getTime()) / 86400000);
    if (daysSinceLast > 14) {
      dataQuality = 'STALE';
    } else if (count >= 3) {
      dataQuality = 'GOOD';
    } else {
      dataQuality = 'MODERATE';
    }
  }

  let slopePerDay = 0;
  if (count >= 2) {
    const daySpan = Math.max(
      1,
      (sorted[count - 1].timestamp.getTime() - sorted[0].timestamp.getTime()) / 86400000
    );
    slopePerDay = Number(((sorted[count - 1].riskScore - sorted[0].riskScore) / daySpan).toFixed(2));
  }

  const persistence = count >= 2 && delta > 0 && (sorted[count - 1].riskScore >= 60);
  const earlyWarningStatus: TemporalAnalysisResult['early_warning_status'] =
    (latest !== null && latest >= 75) || (trajectory === 'WORSENING' && trendStrength === 'STRONG')
      ? 'elevated'
      : trajectory === 'WORSENING'
      ? 'watch'
      : 'normal';

  const explanation =
    count < 2
      ? 'Insufficient longitudinal history; baseline risk snapshot only.'
      : `Risk score moved by ${delta >= 0 ? '+' : ''}${delta} points (${trajectory.toLowerCase()}, ${trendStrength.toLowerCase()} trend) across ${count} check-ins.`;

  return {
    latest_score: latest,
    previous_score: previous,
    delta,
    trajectory,
    trend_strength: trendStrength,
    observations: count,
    data_quality: dataQuality,
    early_warning_status: earlyWarningStatus,
    slope_per_day: slopePerDay,
    persistence,
    explanation,
    history: sorted.map((obs) => ({
      timestamp: obs.timestamp.toISOString(),
      risk_score: obs.riskScore,
      risk_level: obs.riskLevel,
    })),
  };
}

export function buildExplainabilityResult(
  latestRiskScore: number,
  latestRiskLevel: string,
  mode: 'questionnaire' | 'voice',
  domainScores: DomainScoreInput[],
  temporal: TemporalAnalysisResult
) {
  const topContributingFactors = [...domainScores]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((ds) => {
      const level = ds.score >= 8 ? 'High' : ds.score >= 5 ? 'Moderate' : 'Low';
      const label = DOMAIN_LABELS[ds.domain] || ds.domain.replace('_', ' ');
      return {
        domain: ds.domain,
        score: ds.score,
        contribution_level: level,
        reason: `${label.charAt(0).toUpperCase() + label.slice(1)} scored ${ds.score}/10.`,
      };
    });

  const modalityContributions = [
    {
      modality: 'baseline',
      score: latestRiskScore,
      confidence: 1.0,
      weight: mode === 'voice' ? 0.7 : 1.0,
      availability: 'Available',
      contribution: mode === 'voice' ? 'Primary (70%)' : 'Primary (100%)',
      reason: 'Structured 5-domain check-in assessment.',
    },
    {
      modality: 'speech',
      score: mode === 'voice' ? latestRiskScore : undefined,
      confidence: mode === 'voice' ? 0.75 : undefined,
      weight: mode === 'voice' ? 0.3 : 0,
      availability: mode === 'voice' ? 'Available' : 'Unavailable',
      contribution: mode === 'voice' ? 'Secondary (30%)' : 'None',
      reason:
        mode === 'voice'
          ? 'Voice session metadata incorporated into composite check-in.'
          : 'No audio recording submitted in latest check-in.',
    },
    {
      modality: 'nlp',
      availability: 'Unavailable',
      contribution: 'None',
      reason: 'Free-text transcript not captured in latest check-in.',
    },
  ];

  const missingModalities = mode === 'voice' ? ['nlp'] : ['speech', 'nlp'];

  return {
    summary: `Risk score is ${latestRiskScore}/100 (${latestRiskLevel}). ${temporal.explanation}`,
    risk_score: latestRiskScore,
    risk_level: latestRiskLevel,
    top_contributing_factors: topContributingFactors,
    modality_contributions: modalityContributions,
    missing_modalities: missingModalities,
    conflicting_modalities: false,
    temporal_summary: {
      current_risk: latestRiskScore,
      trend: temporal.trajectory.toLowerCase(),
      slope_per_day: temporal.slope_per_day,
      persistence: temporal.persistence,
      recent_change: temporal.delta,
      early_warning_status: temporal.early_warning_status,
      data_quality: temporal.data_quality,
      explanation: temporal.explanation,
    },
    reliability: temporal.data_quality === 'GOOD' ? 'High (Multi-session baseline)' : 'Moderate (Limited history)',
    human_review_note:
      latestRiskScore >= 75
        ? 'Prompt counsellor outreach and safety check recommended.'
        : 'Review trajectory alongside upcoming legal milestones.',
    limitations:
      'This score is a deterministic decision-support indicator only and does not constitute a clinical diagnosis.',
  };
}

export interface DerivedAlertSpec {
  severity: 'moderate' | 'high' | 'critical';
  type: string;
  title: string;
  message: string;
  aiExplanation: string;
  recommendedActions: string[];
}

export function deriveAlertFromCheckIn(
  caseNumber: string,
  latestScore: number,
  latestLevel: RiskLevelType,
  previousScore: number | null
): DerivedAlertSpec | null {
  const spike = previousScore !== null ? latestScore - previousScore : 0;

  if (latestLevel === 'critical' || latestScore >= 80) {
    return {
      severity: 'critical',
      type: 'Distress Spike',
      title: `Critical Distress Risk (${caseNumber})`,
      message: `Check-in risk score reached ${latestScore}/100 (${latestLevel}). Immediate counsellor review advised.`,
      aiExplanation:
        'Deterministic risk scoring crossed the critical threshold (>= 80/100) across self-reported domains.',
      recommendedActions: ['Contact beneficiary', 'Safety protocol review'],
    };
  }

  if (spike >= 15 || latestLevel === 'high') {
    return {
      severity: 'high',
      type: spike >= 15 ? 'Rapid Trend Decline' : 'Elevated Risk',
      title: `Elevated Distress Indicators (${caseNumber})`,
      message:
        spike >= 15
          ? `Risk score increased by +${spike} points to ${latestScore}/100.`
          : `Check-in risk score is ${latestScore}/100 (${latestLevel}).`,
      aiExplanation: 'Elevated domain distress markers or sharp upward trajectory detected.',
      recommendedActions: ['Schedule counselling session', 'Review intervention plan'],
    };
  }

  return null;
}
