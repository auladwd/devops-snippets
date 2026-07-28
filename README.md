# ⚡ DevOps Snippets

DevOps-সম্পর্কিত কোড, কমান্ড ও কনফিগারেশন সুন্দরভাবে সংরক্ষণ ও পরিচালনার জন্য Next.js অ্যাপ্লিকেশন।

## 🚀 Features

- 🔐 **Firebase Google Authentication** — নিরাপদ লগইন
- 📦 **Topic-ভিত্তিক সংগঠন** — Linux, Docker, K8s, CI/CD ইত্যাদি
- 🎨 **Syntax Highlighting** — ৩০০+ ভাষা সাপোর্ট
- 📋 **এক ক্লিকে Copy** — দ্রুত কোড ব্যবহার
- 🔍 **Live Search** — title, code, tags দিয়ে খোঁজ
- ⭐ **Favorites** — গুরুত্বপূর্ণ snippet চিহ্নিত করুন
- 🌙 **Dark/Light Theme** — টগল সুইচ
- 👥 **Multi-user** — প্রতিটি ব্যবহারকারীর আলাদা ডেটা
- 🚀 **CI/CD** — GitHub Actions → cPanel Auto Deploy

## 📋 Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Auth:** Firebase Google Auth
- **Database:** MongoDB Atlas (Mongoose)
- **Code Highlight:** react-syntax-highlighter
- **Styling:** Vanilla CSS (CSS Modules)
- **Deploy:** GitHub Actions → cPanel FTP + SSH

---

## ⚙️ Setup গাইড

### ধাপ ১: প্রজেক্ট Clone করুন

```bash
git clone https://github.com/yourusername/devops-snippets.git
cd devops-snippets
npm install
```

### ধাপ ২: Firebase সেটাপ

1. [Firebase Console](https://console.firebase.google.com) → নতুন প্রজেক্ট তৈরি করুন
2. **Authentication** → **Sign-in method** → **Google** চালু করুন
3. **Project Settings** → **General** → **Your apps** → Web app যোগ করুন
4. Config কপি করুন

**Service Account (Admin SDK এর জন্য):**
1. Firebase Console → **Project Settings** → **Service accounts**
2. **Generate new private key** → JSON ডাউনলোড করুন
3. JSON থেকে `project_id`, `client_email`, `private_key` নিন

### ধাপ ৩: MongoDB Atlas সেটাপ

1. [MongoDB Atlas](https://cloud.mongodb.com) → Free cluster তৈরি করুন
2. **Database Access** → User তৈরি করুন
3. **Network Access** → `0.0.0.0/0` যোগ করুন (বা cPanel IP)
4. **Connect** → **Connect your application** → Connection string কপি করুন

### ধাপ ৪: Environment Variables

```bash
cp .env.local.example .env.local
```

`.env.local` ফাইলে সব মান পূরণ করুন:

```env
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=yourapp.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=yourapp
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=yourapp.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc

# Firebase Admin (Service Account)
FIREBASE_ADMIN_PROJECT_ID=yourapp
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxx@yourapp.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"

# MongoDB Atlas
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/devops-snippets

# App
NEXT_PUBLIC_APP_URL=https://devops.yourdomain.com
```

### ধাপ ৫: Development

```bash
npm run dev
# http://localhost:3000 এ খুলুন
```

---

## 🚀 GitHub Actions → cPanel Deploy

### ধাপ ১: cPanel-এ Node.js App সেটাপ

1. cPanel → **Setup Node.js App**
2. **Create Application:**
   - Node.js version: **20**
   - Application mode: **Production**
   - Application root: `devops.yourdomain.com`
   - Application URL: `devops.yourdomain.com`
   - Application startup file: `server.js` (Next.js standalone)
3. **Create** করুন

### ধাপ ২: GitHub Secrets সেটাপ

Repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

| Secret নাম | মান |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API Key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase Sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase App ID |
| `FIREBASE_ADMIN_PROJECT_ID` | Admin Project ID |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | Admin Client Email |
| `FIREBASE_ADMIN_PRIVATE_KEY` | Admin Private Key |
| `MONGODB_URI` | MongoDB Connection String |
| `NEXT_PUBLIC_APP_URL` | https://devops.yourdomain.com |
| `FTP_SERVER` | cPanel FTP Host |
| `FTP_USERNAME` | cPanel FTP Username |
| `FTP_PASSWORD` | cPanel FTP Password |
| `CPANEL_USERNAME` | cPanel Username |
| `DOMAIN` | yourdomain.com |
| `SSH_HOST` | SSH Host |
| `SSH_USERNAME` | SSH Username |
| `SSH_PASSWORD` | SSH Password |

### ধাপ ৩: Firebase Authorized Domain যোগ করুন

Firebase Console → **Authentication** → **Settings** → **Authorized domains**
→ `devops.yourdomain.com` যোগ করুন

### ধাপ ৪: Deploy

```bash
git add .
git commit -m "Initial deployment"
git push origin main
```

GitHub Actions স্বয়ংক্রিয়ভাবে build করে cPanel-এ deploy করবে।

---

## 📁 Project Structure

```
devops-snippets/
├── app/
│   ├── (auth)/login/        # Login page
│   ├── (dashboard)/         # Protected dashboard
│   │   ├── page.jsx         # All snippets
│   │   └── topic/[slug]/    # Topic-filtered view
│   └── api/                 # REST API routes
├── components/
│   ├── providers/           # Auth & Theme context
│   └── ui/                  # Reusable components
├── lib/                     # Firebase, MongoDB helpers
├── models/                  # Mongoose schemas
├── styles/                  # CSS Modules
└── .github/workflows/       # CI/CD
```

## 🐛 Troubleshooting

**Login কাজ করছে না?**
→ Firebase Console-এ domain authorize করা আছে কিনা চেক করুন

**API 401 Error?**
→ Firebase Admin SDK credentials সঠিক কিনা চেক করুন

**MongoDB Connection Error?**
→ Atlas-এ IP Whitelist এবং connection string চেক করুন


সকল কিছু করা হয়েছে। 