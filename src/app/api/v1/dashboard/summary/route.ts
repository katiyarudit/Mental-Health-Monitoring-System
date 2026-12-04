import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedCounsellor } from '@/lib/auth';
import { Alert, Case } from '@/models';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const cases = await Case.find({ counsellorId: auth.counsellor._id }).lean();

    let totalActiveCases = 0;
    let casesWorsening = 0;
    let casesImproving = 0;
    let casesStable = 0;

    for (const c of cases) {
      if (c.status === 'active' || c.status === 'monitoring') {
        totalActiveCases += 1;
        if (c.trend === 'worsening') casesWorsening += 1;
        else if (c.trend === 'improving') casesImproving += 1;
        else if (c.trend === 'stable') casesStable += 1;
      }
    }

    const caseIds = cases.map((c) => c._id);
    const alerts = caseIds.length > 0 ? await Alert.find({ caseId: { $in: caseIds } }).lean() : [];

    let openAlerts = 0;
    let criticalAlerts = 0;
    let highAlerts = 0;
    let mediumAlerts = 0;
    let lowAlerts = 0;
    let acknowledgedAlerts = 0;
    let resolvedAlerts = 0;

    for (const a of alerts) {
      if (a.isResolved) {
        resolvedAlerts += 1;
      } else {
        openAlerts += 1;
        if (a.isRead) acknowledgedAlerts += 1;
        if (a.severity === 'critical') criticalAlerts += 1;
        else if (a.severity === 'high') highAlerts += 1;
        else if (a.severity === 'moderate') mediumAlerts += 1;
        else if (a.severity === 'low') lowAlerts += 1;
      }
    }

    return NextResponse.json({
      counsellors_on_duty: 1,
      avg_response_time: '5m',
      total_active_cases: totalActiveCases,
      cases_worsening: casesWorsening,
      cases_improving: casesImproving,
      cases_stable: casesStable,
      open_alerts: openAlerts,
      critical_alerts: criticalAlerts,
      high_alerts: highAlerts,
      medium_alerts: mediumAlerts,
      moderate_alerts: mediumAlerts,
      low_alerts: lowAlerts,
      acknowledged_alerts: acknowledgedAlerts,
      resolved_alerts: resolvedAlerts,
    });
  } catch (err) {
    console.error('Dashboard summary error:', err);
    return NextResponse.json({ detail: 'Failed to load dashboard summary' }, { status: 500 });
  }
}
