// app/api/snippets/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Snippet from "@/models/Snippet";
import Topic from "@/models/Topic";
import { verifyToken } from "@/lib/firebaseAdmin";

async function getUserId(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.split("Bearer ")[1];
  const decoded = await verifyToken(token);
  return decoded?.uid || null;
}

// GET /api/snippets?topic=id&search=q&favorite=true
export async function GET(request) {
  try {
    const userId = await getUserId(request);
    if (!userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get("topic");
    const search = searchParams.get("search");
    const favorite = searchParams.get("favorite");

    const query = { userId };
    if (topicId) query.topic = topicId;
    if (favorite === "true") query.isFavorite = true;

    let snippets;
    if (search) {
      snippets = await Snippet.find({
        ...query,
        $text: { $search: search },
      })
        .populate("topic", "name icon color slug")
        .sort({ score: { $meta: "textScore" } });
    } else {
      snippets = await Snippet.find(query)
        .populate("topic", "name icon color slug")
        .sort({ createdAt: -1 });
    }

    return NextResponse.json({ snippets });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/snippets — নতুন snippet তৈরি
export async function POST(request) {
  try {
    const userId = await getUserId(request);
    if (!userId) {
      console.error(
        "[POST /api/snippets] Unauthorized - token invalid or missing",
      );
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();
    console.log("[POST /api/snippets] body:", JSON.stringify(body));
    const { title, code, language, description, topic, tags } = body;

    if (!title || !code || !topic) {
      return NextResponse.json(
        { error: "Title, Code এবং Topic আবশ্যক" },
        { status: 400 },
      );
    }

    const snippet = await Snippet.create({
      title,
      code,
      language,
      description,
      topic,
      tags,
      userId,
    });

    // Topic-এর snippet count বাড়াও
    await Topic.findByIdAndUpdate(topic, { $inc: { snippetCount: 1 } });

    const populated = await snippet.populate("topic", "name icon color slug");
    return NextResponse.json({ snippet: populated }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/snippets] Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
