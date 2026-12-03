import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { findAuthorizedCase, getAuthenticatedCounsellor } from '@/lib/auth';
import { Alert, CaseNote } from '@/models';

const escalateSchema = z.object({
  reason: z.string().trim().min(3),
  escalated_to: z.string().trim().max(150).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ caseId: string }> }
) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const { caseId } = await context.params;
    const body = await req.json();
    const parsed = escalateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { detail: 'Escalation reason must be at least 3 characters' },
        { status: 400 }
      );
    }

    const found = await findAuthorizedCase(caseId, auth.counsellor._id);
    if (found.error) return found.error;

    const { caseDoc } = found;
    const target = parsed.data.escalated_to || 'District Crisis Authority';
    const reason = parsed.data.reason;

    caseDoc.riskLevel = 'critical';
    caseDoc.riskScore = Math.max(caseDoc.riskScore ?? 0, 85);
    caseDoc.trend = 'worsening';
    await caseDoc.save();

    const [alert, note] = await Promise.all([
      Alert.create({
        caseId: caseDoc._id,
        caseNumber: caseDoc.caseNumber,
        severity: 'critical',
        type: 'ESCALATION',
        title: `Case ${caseDoc.caseNumber} Escalated`,
        message: `Escalated to ${target}: ${reason}`,
        recommendedActions: ['Contact crisis authority', 'Immediate beneficiary check-in'],
        isRead: false,
        isResolved: false,
      }),
      CaseNote.create({
        caseId: caseDoc._id,
        counsellorId: auth.counsellor._id,
        content: `[ESCALATION -> ${target}] ${reason}`,
      }),
    ]);

    return NextResponse.json({
      status: 'success',
      case_id: caseDoc.caseNumber,
      risk_level: caseDoc.riskLevel,
      risk_score: caseDoc.riskScore,
      alert_id: alert._id.toString(),
      note_id: note._id.toString(),
    });
  } catch (err) {
    console.error('Escalate case error:', err);
    return NextResponse.json({ detail: 'Failed to escalate case' }, { status: 500 });
  }
}
