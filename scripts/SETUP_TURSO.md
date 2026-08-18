# Turso Database Setup Guide

## Prerequisites
1. Install Turso CLI: `irm https://get.tur.so/install.ps1 | iex`
2. Authenticate: `turso auth login`
3. Create database (if not exists): `turso db create database-teal-garden-vercel-icfg-pt2qhqgjvcj8h9o4grhqycqt`

## Local Setup

### 1. Configure Environment Variables
Edit `.env.local` and add your Turso auth token:
```
TURSO_DATABASE_URL=libsql://database-teal-garden-vercel-icfg-pt2qhqgjvcj8h9o4grhqycqt.aws-us-east-1.turso.io
TURSO_AUTH_TOKEN=your_actual_token_here
```

Get your auth token:
```powershell
turso db tokens create database-teal-garden-vercel-icfg-pt2qhqgjvcj8h9o4grhqycqt
```

### 2. Run Migrations
```powershell
.\scripts\migrate.ps1 -DbName "database-teal-garden-vercel-icfg-pt2qhqgjvcj8h9o4grhqycqt"
```

Or run manually:
```powershell
Get-Content migrations\*.sql | turso db shell database-teal-garden-vercel-icfg-pt2qhqgjvcj8h9o4grhqycqt
```

### 3. Verify Connection
```powershell
turso db shell database-teal-garden-vercel-icfg-pt2qhqgjvcj8h9o4grhqycqt "SELECT name FROM sqlite_master WHERE type='table';"
```

You should see tables like: `users`, `community_posts`, `community_tunes`, `favorites_analytics`, etc.

### 4. Start the App
```powershell
npm run dev
```

The app will auto-create any missing tables via `ensureTables()` on first request.

## Vercel Deployment

Add these environment variables in Vercel Dashboard → Settings → Environment Variables:

| Variable | Value |
|----------|-------|
| `TURSO_DATABASE_URL` | `libsql://database-teal-garden-vercel-icfg-pt2qhqgjvcj8h9o4grhqycqt.aws-us-east-1.turso.io` |
| `TURSO_AUTH_TOKEN` | Your Turso auth token |
| `DEV_ANALYTICS_KEY` | Your dev analytics key (optional) |

Then redeploy.

## What Gets Stored in Turso

| Feature | Tables |
|---------|--------|
| Community Posts | `community_posts`, `post_likes` |
| Community Tunes | `community_tunes` |
| Favorites | `user_favorites`, `favorites_analytics`, `favorites_ranking` |
| Color Analytics | `color_analytics`, `daily_color_stats`, `daily_usage_stats` |
| User Garage | `user_garage` |
| Scan History | `scan_history` |
| Palettes | `palettes`, `palette_likes`, `palette_ratings` |
| Users | `users`, `user_connections`, `user_follows`, `user_achievements` |
| Map Progress | `map_progress` |
| Color Requests | `color_requests`, `color_submissions` |

## Troubleshooting

**"Database not configured" error:**
- Ensure `TURSO_DATABASE_URL` is set in `.env.local` (local) or Vercel env vars (production)
- Ensure `TURSO_AUTH_TOKEN` is set

**"Tracking failed" in console:**
- Check Vercel logs for the actual error
- Ensure Turso database is accessible from Vercel (it is - Turso is serverless-compatible)

**Tables not created:**
- Run migrations manually: `.\scripts\migrate.ps1`
- Or let the app auto-migrate on first request (check logs for "Schema drift handled" messages)
