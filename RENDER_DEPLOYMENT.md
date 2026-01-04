# Render Auto-Deployment Guide

This guide explains how to set up automatic deployment of your Discord bot on Render.

## Prerequisites
- Render account (https://render.com)
- GitHub repository with your bot code
- Discord bot token and client ID

## Step-by-Step Setup

### 1. Push Code to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### 2. Create Render Service
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New +** → **Web Service**
3. Select **Build and deploy from a Git repository**
4. Click **Connect** next to your GitHub repository
5. Select your repository

### 3. Configure Service Settings
- **Name**: `discord-bot` (or your preferred name)
- **Environment**: `Node`
- **Region**: Choose closest to your users
- **Branch**: `main`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Plan**: Free (or Starter for better reliability)

### 4. Add Environment Variables
In the Environment section, add:
- **DISCORD_TOKEN**: Your Discord bot token
- **CLIENT_ID**: Your Discord application client ID
- **NODE_ENV**: `production`

### 5. Enable Auto-Deployment
- Toggle **Auto-deploy** to ON (enabled by default)
- This will automatically redeploy when you push to the main branch

### 6. Deploy
Click **Create Web Service** to start the initial deployment.

## Automatic Deployment Workflow

Once configured, your bot will automatically:
1. **Detect changes** - When you push to the `main` branch
2. **Build** - Run `npm install` to install dependencies
3. **Start** - Execute `npm start` to start the bot
4. **Monitor** - Keep the service running and restart if it crashes

## GitHub Integration (Push-to-Deploy)

### Auto-Deploy on Push
1. In Render Dashboard → Your Web Service → Settings
2. Scroll to **Deploy Hook**
3. Copy the hook URL
4. In GitHub repository → Settings → Webhooks
5. Click **Add webhook**
6. Paste the Render hook URL
7. Event: **Push events**
8. Click **Add webhook**

Now every `git push` to your main branch will trigger automatic deployment!

## Monitoring & Logs

### View Logs
- Go to your Render service dashboard
- Click **Logs** to see real-time bot output

### Restart Service
- Click the three-dot menu → **Restart**

### Pause Service
- Click the three-dot menu → **Suspend** (stops billing on free tier)

## Important Notes

### Free Tier Limitations
- Services spin down after 15 minutes of inactivity
- Not suitable for always-on bots
- Use Starter Plan ($7/month) for production

### Keep Bot Always Active
To prevent spindown, add a health check or use a service like Uptime Robot:
1. Create a simple HTTP endpoint in your bot
2. Configure Render Health Check to ping it
3. Or use external monitoring service

### Database
- Render doesn't have persistent storage on free tier
- Use external databases (MongoDB Atlas, etc.) for persistent data
- Local JSON files will be lost on redeploy

## Troubleshooting

### Deployment Fails
- Check build logs in Render dashboard
- Ensure `package.json` is correct
- Verify all dependencies are listed

### Bot Won't Start
- Check environment variables are set correctly
- Review bot logs in Render dashboard
- Ensure DISCORD_TOKEN and CLIENT_ID are valid

### Changes Not Deploying
- Verify auto-deploy is enabled in settings
- Check GitHub webhook delivery in repository settings
- Force redeploy by clicking the deploy button

## Switching to Paid Plan

For a production bot that runs 24/7:
1. Go to service Settings
2. Click **Plan** → Select **Starter** ($7/month)
3. No downtime during upgrade

## Redeploying Without Changes

To manually redeploy:
1. Go to Render dashboard
2. Click your service
3. Click **Manual Deploy** → **Deploy latest commit**

---

**Setup complete!** Your Discord bot will now auto-deploy whenever you push code to GitHub.
