import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeTemporal,
  buildExplainabilityResult,
  deriveAlertFromCheckIn,
  evaluateBaselineRisk,
} from '../riskEngine';

describe('evaluateBaselineRisk', () => {
  it('maps low scores to stable', () => {
    const res = evaluateBaselineRisk([
      { domain: 'mood', score: 2 },
      { domain: 'sleep', score: 2 },
      { domain: 'safety', score: 1 },
      { domain: 'social_support', score: 2 },
      { domain: 'legal_anxiety', score: 3 },
    ]);
    assert.equal(res.rawScore, 10);
    assert.equal(res.riskScore, 20);
    assert.equal(res.wellbeingScore, 80);
    assert.equal(res.riskLevel, 'stable');
    assert.deepEqual(res.contributingFactors, []);
  });

  it('maps moderate, high, and critical thresholds and flags factors >= 7', () => {
    const moderate = evaluateBaselineRisk([
      { domain: 'mood', score: 4 },
      { domain: 'sleep', score: 4 },
      { domain: 'safety', score: 3 },
      { domain: 'social_support', score: 3 },
      { domain: 'legal_anxiety', score: 4 },
    ]);
    assert.equal(moderate.riskLevel, 'moderate');

    const high = evaluateBaselineRisk([
      { domain: 'mood', score: 7 },
      { domain: 'sleep', score: 6 },
      { domain: 'safety', score: 5 },
      { domain: 'social_support', score: 4 },
      { domain: 'legal_anxiety', score: 8 },
    ]);
    assert.equal(high.riskLevel, 'high');
    assert.equal(high.contributingFactors[0], 'legal anxiety');
    assert.equal(high.contributingFactors[1], 'low mood / emotional distress');

    const critical = evaluateBaselineRisk([
      { domain: 'mood', score: 9 },
      { domain: 'sleep', score: 8 },
      { domain: 'safety', score: 8 },
      { domain: 'social_support', score: 7 },
      { domain: 'legal_anxiety', score: 9 },
    ]);
    assert.equal(critical.riskLevel, 'critical');
  });
});

describe('analyzeTemporal & explainability', () => {
  it('detects worsening strong trend and produces explainability payload', () => {
    const now = new Date('2026-12-03T10:00:00Z');
    const temporal = analyzeTemporal(
      [
        { timestamp: new Date('2026-11-28T10:00:00Z'), riskScore: 42, riskLevel: 'moderate' },
        { timestamp: new Date('2026-12-01T10:00:00Z'), riskScore: 55, riskLevel: 'moderate' },
        { timestamp: new Date('2026-12-03T10:00:00Z'), riskScore: 76, riskLevel: 'high' },
      ],
      now
    );
    assert.equal(temporal.trajectory, 'WORSENING');
    assert.equal(temporal.trend_strength, 'STRONG');
    assert.equal(temporal.delta, 21);
    assert.equal(temporal.data_quality, 'GOOD');
    assert.equal(temporal.early_warning_status, 'elevated');

    const explanation = buildExplainabilityResult(
      76,
      'high',
      'questionnaire',
      [{ domain: 'legal_anxiety', score: 9 }],
      temporal
    );
    assert.equal(explanation.risk_score, 76);
    assert.equal(explanation.top_contributing_factors[0].domain, 'legal_anxiety');
    assert.equal(explanation.temporal_summary.trend, 'worsening');
  });

  it('marks stale data quality after 14 days', () => {
    const now = new Date('2026-12-03T10:00:00Z');
    const temporal = analyzeTemporal(
      [{ timestamp: new Date('2026-11-01T10:00:00Z'), riskScore: 30, riskLevel: 'stable' }],
      now
    );
    assert.equal(temporal.data_quality, 'STALE');
  });
});

describe('deriveAlertFromCheckIn', () => {
  it('triggers critical alert and spike alert appropriately', () => {
    const crit = deriveAlertFromCheckIn('MH-2026-0015', 90, 'critical', 70);
    assert.ok(crit);
    assert.equal(crit.severity, 'critical');

    const spike = deriveAlertFromCheckIn('MH-2026-0041', 62, 'moderate', 40);
    assert.ok(spike);
    assert.equal(spike.severity, 'high');

    const normal = deriveAlertFromCheckIn('MH-2026-0037', 25, 'stable', 24);
    assert.equal(normal, null);
  });
});
