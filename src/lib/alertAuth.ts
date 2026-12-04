import { NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { Alert, type IAlert, Case } from '@/models';

export async function findAuthorizedAlert(
  alertId: string,
  counsellorId: Types.ObjectId
): Promise<{ alert: IAlert; error?: never } | { alert?: never; error: NextResponse }> {
  if (!Types.ObjectId.isValid(alertId)) {
    return { error: NextResponse.json({ detail: 'Alert not found or unauthorized' }, { status: 404 }) };
  }

  const alert = await Alert.findById(alertId);
  if (!alert) {
    return { error: NextResponse.json({ detail: 'Alert not found or unauthorized' }, { status: 404 }) };
  }

  const caseDoc = await Case.findById(alert.caseId);
  if (!caseDoc || !caseDoc.counsellorId || !caseDoc.counsellorId.equals(counsellorId)) {
    return { error: NextResponse.json({ detail: 'Alert not found or unauthorized' }, { status: 404 }) };
  }

  return { alert };
}
