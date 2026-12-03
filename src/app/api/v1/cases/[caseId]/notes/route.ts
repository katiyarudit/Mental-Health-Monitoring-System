import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findAuthorizedCase, getAuthenticatedCounsellor } from '@/lib/auth';
import { CaseNote } from '@/models';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ caseId: string }> }
) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const { caseId } = await context.params;
    const found = await findAuthorizedCase(caseId, auth.counsellor._id);
    if (found.error) return found.error;

    const notes = await CaseNote.find({ caseId: found.caseDoc._id }).sort({ createdAt: -1 });
    return NextResponse.json(
      notes.map((n) => ({
        id: n._id.toString(),
        case_id: found.caseDoc.caseNumber,
        content: n.content,
        created_at: n.createdAt ? n.createdAt.toISOString() : null,
      }))
    );
  } catch (err) {
    console.error('List notes error:', err);
    return NextResponse.json({ detail: 'Failed to load case notes' }, { status: 500 });
  }
}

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
    const content = typeof body?.content === 'string' ? body.content.trim() : '';
    if (!content) {
      return NextResponse.json({ detail: 'Note content must not be blank' }, { status: 400 });
    }

    const found = await findAuthorizedCase(caseId, auth.counsellor._id);
    if (found.error) return found.error;

    const created = await CaseNote.create({
      caseId: found.caseDoc._id,
      counsellorId: auth.counsellor._id,
      content,
    });

    return NextResponse.json({
      status: 'success',
      message: 'Note added',
      note: {
        id: created._id.toString(),
        case_id: found.caseDoc.caseNumber,
        content: created.content,
        created_at: created.createdAt ? created.createdAt.toISOString() : null,
      },
    });
  } catch (err) {
    console.error('Create note error:', err);
    return NextResponse.json({ detail: 'Failed to save case note' }, { status: 500 });
  }
}
