import type { IUser } from '@/models';
import { Alert, Case, CheckIn } from '@/models';
import {
  deriveAlertFromCheckIn,
  evaluateBaselineRisk,
  type DomainScoreInput,
} from '@/lib/riskEngine';

export async function recordUserCheckIn(params: {
  user: IUser;
  mode: 'questionnaire' | 'voice';
  mood?: string | null;
  domainScores: DomainScoreInput[];
  durationSeconds?: number | null;
  answers?: Record<string, unknown> | null;
}) {
  const { user, mode, mood = null, domainScores, durationSeconds = null, answers = null } = params;
  const risk = evaluateBaselineRisk(domainScores);

  const previousCheckIn = await CheckIn.findOne({ userId: user._id }).sort({ createdAt: -1 });
  const previousScore = previousCheckIn ? previousCheckIn.riskScore : null;

  const checkIn = await CheckIn.create({
    userId: user._id,
    caseId: user.caseId ?? null,
    mode,
    mood,
    domainScores,
    answers,
    rawScore: risk.rawScore,
    wellbeingScore: risk.wellbeingScore,
    riskScore: risk.riskScore,
    riskLevel: risk.riskLevel,
    durationSeconds,
  });

  if (user.caseId) {
    const caseDoc = await Case.findById(user.caseId);
    if (caseDoc) {
      caseDoc.totalSessions = (caseDoc.totalSessions ?? 0) + 1;
      caseDoc.streak = (caseDoc.streak ?? 0) + 1;
      caseDoc.riskScore = risk.riskScore;
      caseDoc.riskLevel = risk.riskLevel;
      if (previousScore !== null) {
        if (risk.riskScore > previousScore) caseDoc.trend = 'worsening';
        else if (risk.riskScore < previousScore) caseDoc.trend = 'improving';
        else caseDoc.trend = 'stable';
      }
      await caseDoc.save();

      const alertSpec = deriveAlertFromCheckIn(
        caseDoc.caseNumber,
        risk.riskScore,
        risk.riskLevel,
        previousScore
      );
      if (alertSpec) {
        await Alert.create({
          caseId: caseDoc._id,
          caseNumber: caseDoc.caseNumber,
          severity: alertSpec.severity,
          type: alertSpec.type,
          title: alertSpec.title,
          message: alertSpec.message,
          aiExplanation: alertSpec.aiExplanation,
          recommendedActions: alertSpec.recommendedActions,
          isRead: false,
          isResolved: false,
        });
      }
    }
  }

  return {
    check_in_id: checkIn._id.toString(),
    raw_score: risk.rawScore,
    wellbeing_score: risk.wellbeingScore,
    risk_score: risk.riskScore,
    risk_level: risk.riskLevel,
    mood,
    contributing_factors: risk.contributingFactors,
    domain_scores: domainScores,
    created_at: checkIn.createdAt.toISOString(),
  };
}
