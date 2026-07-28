// scripts/fix-index.mjs — one-time run করুন
// MONGODB_URI=your_uri node scripts/fix-index.mjs
import mongoose from 'mongoose';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// .env.local থেকে MONGODB_URI পড়ুন
let uri = process.env.MONGODB_URI;

if (!uri) {
  try {
    const envFile = readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8');
    const match = envFile.match(/^MONGODB_URI=(.+)$/m);
    if (match) uri = match[1].trim();
  } catch {
    // ignore
  }
}

if (!uri) {
  console.error('❌ MONGODB_URI পাওয়া যায়নি।');
  console.error('   নিচের command দিয়ে চালান:');
  console.error('   MONGODB_URI=your_uri node scripts/fix-index.mjs');
  process.exit(1);
}

console.log('🔗 MongoDB তে connect করছি...');
await mongoose.connect(uri);

const col = mongoose.connection.db.collection('snippets');
const indexes = await col.indexes();

console.log(
  'বর্তমান indexes:',
  indexes.map(i => i.name),
);

const textIndex = indexes.find(i => i.name?.includes('text'));
if (textIndex) {
  await col.dropIndex(textIndex.name);
  console.log(`✅ "${textIndex.name}" text index drop হয়েছে`);
} else {
  console.log('ℹ️  কোনো text index পাওয়া যায়নি — সম্ভবত আগেই ঠিক আছে');
}

await mongoose.disconnect();
console.log('✅ Done — এখন server restart করুন, নতুন index auto-create হবে');
