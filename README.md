# All code related including the README.md is generated through AntiGravity using Gemini 3.1 Pro (High) model. All idea, concept, logic, and architecture is designed by me.

# 💊 Med Tracker

A beautifully designed, premium **Medication Tracker** web application built with [Vite](https://vitejs.dev/) + [React](https://react.dev/). This application features a modern glassmorphism UI, a secure custom authentication layer, and a full Postgres Database backend via Vercel Serverless.

It even includes a specialized GitHub Action that perfectly handles automated daily schedule roll-overs!

## ✨ Features
* **Modern aesthetic:** Implements sleek CSS grid layouts, dynamic hover pulses, and custom SVG iconography.
* **Full-Stack Persistence:** Saves data securely on the backend using a fully-managed PostgreSQL database.
* **Smart Time Windows:** Organizes medication by "Morning", "Evening", and "Night".
* **Daily Auto-Reset:** Every day at **Midnight GMT+7**, an automated GitHub Action resets all "taken" medication back to "pending," preparing your dashboard for the new day automatically.
* **Privacy Layer:** Built-in password-protected dashboard overlay.
* **Responsive State:** Lightning-fast optimistic UI updates seamlessly paired with backend tracking.

---

## 🚀 Deployment Guide (100% Free)
This application is designed specifically to run perfectly entirely within the **Free Tiers** of Vercel and Neon (PostgreSQL).

### Step 1: Clone & Configure
1. Fork or clone this repository to your own GitHub account.
2. The site uses a password to unlock the dashboard. The default password is `password123`. 
   > *To change your password:* In your final Vercel deployment, add an Environment Variable named `VITE_APP_PASSWORD` and set it to your desired password!

### Step 2: Deploy Frontend to Vercel
1. Log into [Vercel](https://vercel.com) and click **Add New -> Project**.
2. Import your GitHub repository.
3. Click "Deploy". It will deploy immediately (but you still need to set up the database).

### Step 3: Connect Neon PostgreSQL
1. On Vercel, navigate to your newly deployed project's dashboard.
2. Click the **Storage** tab.
3. Click **Create Database** and select **Neon PostgreSQL**.
4. Accept the prompts. Vercel will automatically generate a free database and inject the credentials (like `POSTGRES_URL`) directly into your Environment Variables!

**Important**: Because the database is brand new, it has no tables. You will need to click the `Storage` tab, select your new database, and click the **Data / Query** subtab to run this initialization script:
```sql
CREATE TABLE IF NOT EXISTS meds (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  dosage VARCHAR(255),
  "timeWindow" VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Step 4: Configure the Midnight Auto-Reset
Vercel handles the database, but GitHub Actions handles the clock. You need to link them securely!

1. Generate a random password to act as your secure API Key. (e.g. `super_secret_cron_key_1234`).
2. In your **Vercel** Project -> **Settings -> Environment Variables**, add:
   * **Key**: `CRON_SECRET`
   * **Value**: *(Your random password)*
   *(Click "Redeploy" in the Deployments tab to make this active).*
3. In your **GitHub** Repository -> **Settings -> Secrets and variables -> Actions**, add two new **Repository Secrets**:
   * **Name**: `CRON_SECRET`
   * **Secret**: *(Your same random password)*
   * **Name**: `VERCEL_API_URL`
   * **Secret**: *(Your exact Vercel deployed URL, e.g. `https://med-tracker-app.vercel.app` - no slash at the end)*.

You're done! Your application is live, universally synced across all of your devices, locked behind your chosen password, and will magically roll-over every day at Midnight!

## 💻 Running Locally
If you want to modify the code locally, you will need to tie it to your live Postgres Database:
```powershell
# 1. Install Vercel CLI
npm install -g vercel

# 2. Link your local project to your Vercel project
vercel link

# 3. Pull down the Environmental Variables (e.g. POSTGRES_URL)
vercel env pull

# 4. Start the development server (DO NOT use 'npm run dev'!)
vercel dev
```
By running `vercel dev`, it automatically simulates the Serverless Postgres backend environment natively on your local machine.
