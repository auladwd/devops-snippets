// app/api/topics/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Topic from '@/models/Topic';
import { verifyToken } from '@/lib/firebaseAdmin';

// Token header থেকে userId বের করে
async function getUserId(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.split('Bearer ')[1];
  const decoded = await verifyToken(token);
  return decoded?.uid || null;
}

// GET /api/topics — সব topic আনো
export async function GET(request) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const topics = await Topic.find({ userId }).sort({ createdAt: 1 });
    return NextResponse.json({ topics });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/topics — নতুন topic তৈরি
export async function POST(request) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const body = await request.json();
    const { name, icon, color, description } = body;

    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    // Slug তৈরি
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    const topic = await Topic.create({ name, slug, icon, color, description, userId });
    return NextResponse.json({ topic }, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'এই নামের Topic আগেই আছে' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
