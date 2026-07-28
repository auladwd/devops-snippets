// app/api/snippets/[id]/route.js
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Snippet from '@/models/Snippet';
import Topic from '@/models/Topic';
import { verifyToken } from '@/lib/firebaseAdmin';

async function getUserId(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.split('Bearer ')[1];
  const decoded = await verifyToken(token);
  return decoded?.uid || null;
}

// GET /api/snippets/[id]
export async function GET(request, { params }) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const snippet = await Snippet.findOne({ _id: params.id, userId }).populate(
      'topic',
      'name icon color slug'
    );

    if (!snippet) return NextResponse.json({ error: 'Snippet পাওয়া যায়নি' }, { status: 404 });
    return NextResponse.json({ snippet });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT /api/snippets/[id] — snippet সম্পাদনা
export async function PUT(request, { params }) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const body = await request.json();

    const snippet = await Snippet.findOneAndUpdate(
      { _id: params.id, userId },
      { ...body, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('topic', 'name icon color slug');

    if (!snippet) return NextResponse.json({ error: 'Snippet পাওয়া যায়নি' }, { status: 404 });
    return NextResponse.json({ snippet });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE /api/snippets/[id]
export async function DELETE(request, { params }) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const snippet = await Snippet.findOneAndDelete({ _id: params.id, userId });
    if (!snippet) return NextResponse.json({ error: 'Snippet পাওয়া যায়নি' }, { status: 404 });

    // Topic-এর snippet count কমাও
    await Topic.findByIdAndUpdate(snippet.topic, { $inc: { snippetCount: -1 } });

    return NextResponse.json({ message: 'Snippet মুছে গেছে' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
