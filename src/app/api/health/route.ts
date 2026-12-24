import { NextResponse } from 'next/server';

export async function GET() {
  const serverKeyAvailable = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0
  );
  return NextResponse.json({
    ok: true,
    serverKeyAvailable,
    service: 'OneSoftwareCompany Studio API',
  });
}
