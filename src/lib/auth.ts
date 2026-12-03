import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { Case, type ICase, Counsellor, type ICounsellor, User, type IUser } from '@/models';

const JWT_SECRET = process.env.JWT_SECRET || 'mindsafe-dev-secret-change-in-production';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'];

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}

export function signAccessToken(counsellorId: string): string {
  return jwt.sign({ sub: counsellorId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyAccessToken(token: string): { sub: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;
    if (!decoded || typeof decoded.sub !== 'string') return null;
    return { sub: decoded.sub };
  } catch {
    return null;
  }
}

export async function getAuthenticatedCounsellor(
  req: NextRequest
): Promise<{ counsellor: ICounsellor; error?: never } | { counsellor?: never; error: NextResponse }> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      error: NextResponse.json({ detail: 'Could not validate credentials' }, { status: 401 }),
    };
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyAccessToken(token);
  if (!payload || !Types.ObjectId.isValid(payload.sub)) {
    return {
      error: NextResponse.json({ detail: 'Could not validate credentials' }, { status: 401 }),
    };
  }

  const counsellor = await Counsellor.findById(payload.sub);
  if (!counsellor) {
    return {
      error: NextResponse.json({ detail: 'Could not validate credentials' }, { status: 401 }),
    };
  }

  if (!counsellor.isActive) {
    return {
      error: NextResponse.json({ detail: 'Inactive counsellor' }, { status: 403 }),
    };
  }

  return { counsellor };
}

export async function findUserByIdOrExternal(userId: string): Promise<IUser | null> {
  if (Types.ObjectId.isValid(userId)) {
    const byId = await User.findById(userId);
    if (byId) return byId;
  }
  return User.findOne({ externalId: userId });
}

export async function findAuthorizedCase(
  caseId: string,
  counsellorId: Types.ObjectId
): Promise<{ caseDoc: ICase; error?: never } | { caseDoc?: never; error: NextResponse }> {
  const decodedId = decodeURIComponent(caseId);
  let caseDoc: ICase | null = await Case.findOne({ caseNumber: decodedId });
  if (!caseDoc && Types.ObjectId.isValid(decodedId)) {
    caseDoc = await Case.findById(decodedId);
  }

  if (!caseDoc) {
    return { error: NextResponse.json({ detail: 'Case not found' }, { status: 404 }) };
  }

  if (!caseDoc.counsellorId || !caseDoc.counsellorId.equals(counsellorId)) {
    return {
      error: NextResponse.json({ detail: 'Not authorized to access this case' }, { status: 403 }),
    };
  }

  return { caseDoc };
}

export function serializeCase(c: ICase) {
  return {
    id: c.caseNumber,
    caseNumber: c.caseNumber,
    patientName: 'Patient',
    caseType: c.caseType,
    court: c.court ?? null,
    city: c.city ?? null,
    riskLevel: c.riskLevel ? c.riskLevel.charAt(0).toUpperCase() + c.riskLevel.slice(1) : 'Stable',
    riskScore: c.riskScore ?? 0,
    trend: c.trend ?? 'stable',
    nextSession: c.nextHearingDate ? c.nextHearingDate.toISOString().slice(0, 10) : null,
    streak: c.streak ?? 0,
    status: c.status ?? 'active',
  };
}
