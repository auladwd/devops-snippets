// app/api/topics/[id]/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Topic from '@/models/Topic';
import Snippet from '@/models/Snippet';
import { verifyToken } from '@/lib/firebaseAdmin';

async function getUserId(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.split('Bearer ')[1];
  const decoded = await verifyToken(token);
  return decoded?.uid || null;
}

// PUT /api/topics/[id] — topic সম্পাদনা
export async function PUT(request, { params }) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const body = await request.json();
    const { name, icon, color, description } = body;

    const slug = name
      ? name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').trim()
      : undefined;

    const topic = await Topic.findOneAndUpdate(
      { _id: params.id, userId },
      { name, slug, icon, color, description },
      { new: true, runValidators: true }
    );

    if (!topic) return NextResponse.json({ error: 'Topic পাওয়া যায়নি' }, { status: 404 });
    return NextResponse.json({ topic });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE /api/topics/[id] — topic মুছে ফেলো
export async function DELETE(request, { params }) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const topic = await Topic.findOneAndDelete({ _id: params.id, userId });
    if (!topic) return NextResponse.json({ error: 'Topic পাওয়া যায়নি' }, { status: 404 });

    // সংশ্লিষ্ট সব snippet-ও মুছে ফেলো
    await Snippet.deleteMany({ topic: params.id, userId });

    return NextResponse.json({ message: 'Topic এবং সব snippet মুছে গেছে' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
