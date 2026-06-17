# Portfolio Contact Form Setup Guide
## Firebase Database + Email Notifications + Netlify Serverless

This guide walks you through setting up your portfolio contact form to:
1. **Save messages to Firebase Realtime Database** (Google Cloud)
2. **Send you email notifications** via Resend
3. **Deploy as a serverless function** on Netlify

---

## Step 1: Set Up Firebase Project

### 1.1 Create a Firebase Project
- Go to **[firebase.google.com](https://firebase.google.com)**
- Click **"Get Started"** or **"Go to Console"**
- Click **"Create a project"**
- Enter project name: `jawahar-portfolio` (or your choice)
- **Don't** enable Google Analytics (optional)
- Click **"Create project"** and wait for it to finish

### 1.2 Create a Realtime Database
- In Firebase Console, go to **Build → Realtime Database**
- Click **"Create Database"**
- Select **Location**: `asia-southeast1` (closest to Chennai) or `us-central1`
- **Security Rules**: Start with **Test Mode** (we'll tighten this later)
- Click **"Enable"**

### 1.3 Get Your Firebase Credentials
- Go to **Project Settings** (gear icon, top-left)
- Click **"Service accounts"** tab
- Click **"Generate New Private Key"**
- A JSON file downloads — **keep it safe, don't commit to git**

### 1.4 Find Your Database URL
- Go back to **Realtime Database**
- Copy the URL at the top (looks like: `https://your-project.firebaseio.com`)

### 1.5 Get Web Config (for client SDK)
- In **Project Settings**, go to **"General"** tab
- Scroll down to **"Your apps"** section
- Click the `</>` icon to create a web app
- Enter app name: `portfolio-web`
- Copy the config object — you'll need these values

---

## Step 2: Set Up Resend (Email Service)

### 2.1 Create Resend Account
- Go to **[resend.com](https://resend.com)**
- Sign up (free account, no credit card needed)
- Verify your email

### 2.2 Get API Key
- Go to **API Keys** section
- Copy your API key (starts with `re_` or `test_`)

### 2.3 (Optional) Verify Custom Domain
- To send from your own domain (`hello@yourdomain.com`), add DNS records in your domain provider
- For now, using `onboarding@resend.dev` is fine for testing

---

## Step 3: Add Environment Variables to Netlify

Go to your **Netlify site dashboard**:

1. **Site settings → Build & deploy → Environment**
2. Click **"Edit variables"**
3. Add these 8 variables:

```
FIREBASE_API_KEY = [from web config]
FIREBASE_AUTH_DOMAIN = [from web config]
FIREBASE_PROJECT_ID = [from web config]
FIREBASE_DATABASE_URL = https://your-project.firebaseio.com
FIREBASE_STORAGE_BUCKET = [from web config]
FIREBASE_MESSAGING_SENDER_ID = [from web config]
FIREBASE_APP_ID = [from web config]
RESEND_API_KEY = re_xxxxxxxxxxxxx
```

**Where to find each:**
- **Firebase values**: Project Settings → General tab, scroll to "Your apps"
- **DATABASE_URL**: Realtime Database page, top of the screen
- **RESEND_API_KEY**: resend.com → API Keys

---

## Step 4: Update Your Project Files

Your repo structure should look like:
```
your-portfolio/
├── index.html                    (your site)
├── netlify.toml                  (config file)
└── netlify/
    └── functions/
        ├── contact.js            (serverless function)
        └── package.json          (dependencies)
```

**All three files are provided** — just copy them to your repo.

---

## Step 5: Deploy to Netlify

### 5.1 Via Git (Recommended)
```bash
# Clone or create your repo
git clone your-repo
cd your-repo

# Add and commit files
git add .
git commit -m "Add Firebase + email backend"
git push origin main
```

Netlify auto-deploys. Check the **Deployments** tab.

### 5.2 Via Netlify Drop (Quick Test)
- Drag your folder to [app.netlify.com/drop](https://app.netlify.com/drop)
- Netlify creates a temp site (good for testing)

---

## Step 6: Test the Form

1. Visit your site
2. Fill the contact form
3. Click **"Send Message"**
4. You should see: ✅ **"Message sent!"**
5. Check:
   - **Your email** for the notification
   - **Firebase Realtime Database** → New entry in `messages` table

---

## Troubleshooting

### "Failed to send message" error
- Check Netlify function logs: **Deployments → Function Logs**
- Make sure all 8 environment variables are set
- Verify Resend API key is correct

### Message not saving to Firebase
- Check Firebase credentials in env vars
- Make sure Database **Security Rules** allow writes (Test Mode is fine for now)
- Check Netlify function logs for Firebase errors

### Email not sending
- Verify `RESEND_API_KEY` is correct
- Check your email address in the code (`jawahara.ece2023@citchennai.net`)
- Go to [resend.com/emails](https://resend.com/emails) — can you see sent emails there?

### Netlify Function not deploying
- Check `netlify.toml` is in project root
- Check `netlify/functions/` folder exists
- Run: `netlify deploy --prod` (install Netlify CLI first if needed)

---

## Next Steps (Security & Polish)

### 1. Tighten Firebase Security Rules
Replace the default Test Mode rules with:
```json
{
  "rules": {
    "messages": {
      ".read": false,
      ".write": false,
      "$message": {
        ".write": "root.child('messages').child($message).parent().numChildren() < 1000"
      }
    }
  }
}
```

### 2. Create an Admin Dashboard (Optional)
Build a simple page to view messages:
- Query Firebase: `GET /messages`
- Display in a table with timestamp, sender, subject
- Add "Mark as read" button

### 3. Add Rate Limiting
Prevent spam by limiting messages per IP:
```javascript
// In contact.js, check headers['x-forwarded-for'] and rate-limit via a simple counter
```

### 4. Use a Custom Domain for Emails
- Verify your domain in Resend
- Change sender from `onboarding@resend.dev` to `hello@youromain.com`

---

## File Reference

### netlify.toml
Tells Netlify where functions live and creates `/api/contact` route.

### netlify/functions/contact.js
- Validates form input
- Saves to Firebase
- Sends email via Resend
- Returns success/error

### netlify/functions/package.json
- Lists `firebase` and `uuid` as dependencies
- Netlify auto-installs before deploying

---

## Summary

Your contact form now:
- ✅ Saves every message to **Firebase** (persistent, queryable, backed up)
- ✅ Sends you an **email notification** immediately
- ✅ Runs on **Netlify serverless** (no server to manage, free tier included)
- ✅ Is **secure** (server-side validation, env vars hidden)

**Total cost**: ~$0/month (Firebase free tier: 100 simultaneous connections, Resend free: 3000 emails/month, Netlify free: 125k function invocations/month)

---

## Questions?

If something breaks:
1. Check **Netlify function logs** (Deployments → Function logs)
2. Check **Firebase console** for message entries
3. Check **Resend dashboard** for email delivery status
4. Verify all 8 env vars are set correctly
