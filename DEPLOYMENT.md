# Deployment Guide

Complete guide for deploying Community Intelligence Platform to Railway or Render.

## Pre-Deployment Checklist

- [ ] OpenAI API key ready
- [ ] Discord bot token (optional but recommended)
- [ ] Telegram bot token (optional)
- [ ] GitHub account
- [ ] Railway or Render account

## Option 1: Deploy to Railway (Recommended)

Railway offers the fastest deployment with automatic PostgreSQL setup.

### Step 1: Prepare Your Code

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
git remote add origin <your-github-repo-url>
git push -u origin main
```

### Step 2: Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Railway will auto-detect the Node.js project

### Step 3: Add PostgreSQL Database

1. In your Railway project dashboard, click "New"
2. Select "Database" → "PostgreSQL"
3. Railway automatically creates `DATABASE_URL` environment variable

### Step 4: Set Environment Variables

In Railway dashboard, go to your service → Variables:

```
NODE_ENV=production
OPENAI_API_KEY=sk-your-actual-openai-key
JWT_SECRET=generate-random-secret-here
DISCORD_BOT_TOKEN=your-discord-token (optional)
DISCORD_GUILD_ID=your-guild-id (optional)
DISCORD_CHANNEL_ID=your-channel-id (optional)
TELEGRAM_BOT_TOKEN=your-telegram-token (optional)
TELEGRAM_CHAT_ID=your-chat-id (optional)
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 5: Deploy

Railway automatically deploys on git push. Your app will be live at:
```
https://your-app-name.up.railway.app
```

### Step 6: Seed the Database

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run seed
railway run npm run db:seed
```

### Step 7: Access Your Dashboard

Visit your Railway URL and you should see the Community Intelligence dashboard!

Default login:
- Email: `admin@example.com`
- Password: `admin123`

**⚠️ Change this immediately in production!**

---

## Option 2: Deploy to Render

Render offers free tier with automatic deploys.

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git push -u origin main
```

### Step 2: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Grant Render access to your repository

### Step 3: Create New Web Service

1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Render detects the `render.yaml` configuration file
4. Click "Apply"

Render will automatically:
- Create PostgreSQL database
- Set up the web service
- Link database connection string

### Step 4: Add Environment Variables

In Render dashboard, go to Environment:

```
OPENAI_API_KEY=sk-your-actual-key
DISCORD_BOT_TOKEN=your-token (optional)
TELEGRAM_BOT_TOKEN=your-token (optional)
```

Other variables are auto-configured from `render.yaml`.

### Step 5: Manual Deployment

If not auto-detected, configure manually:

- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Health Check Path**: `/api/health`

### Step 6: Seed Database

SSH into your Render instance or use the Render Shell:

```bash
npm run db:seed
```

### Step 7: Access Your Dashboard

Your app will be live at:
```
https://your-app-name.onrender.com
```

---

## Post-Deployment Steps

### 1. Change Admin Password

```bash
# Using Railway CLI
railway run node -e "
const db = require('./models');
const bcrypt = require('bcryptjs');
(async () => {
  const user = await db.User.findOne({ where: { email: 'admin@example.com' }});
  user.password = await bcrypt.hash('NEW_SECURE_PASSWORD', 10);
  await user.save();
  console.log('Password updated!');
  process.exit(0);
})();
"
```

### 2. Test Discord Integration

Send a message with a question in your Discord channel:
```
What is staking?
```

You should see:
- Bot reacts with 👀
- Question appears in dashboard
- AI generates response within seconds

### 3. Configure Automation Rules

1. Login to dashboard
2. Go to "Automation Rules"
3. Enable/disable rules as needed
4. Test with sample questions

### 4. Add Knowledge Base

Upload your project documents:

```bash
curl -X POST https://your-app.railway.app/api/knowledge/upload \
  -F "file=@whitepaper.pdf" \
  -F "type=whitepaper"
```

### 5. Monitor Performance

Check these endpoints:
- Health: `https://your-app/api/health`
- Metrics: `https://your-app/api/metrics`

---

## Environment Variables Reference

### Required

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Auto-set by Railway/Render |
| `OPENAI_API_KEY` | OpenAI API key | `sk-proj-...` |
| `JWT_SECRET` | Secret for JWT tokens | Generate with crypto |

### Optional - Discord

| Variable | Description | How to Get |
|----------|-------------|------------|
| `DISCORD_BOT_TOKEN` | Discord bot token | Discord Developer Portal |
| `DISCORD_GUILD_ID` | Server ID | Enable Developer Mode → Right-click server |
| `DISCORD_CHANNEL_ID` | Channel ID | Right-click channel → Copy ID |

### Optional - Telegram

| Variable | Description | How to Get |
|----------|-------------|------------|
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | @BotFather |
| `TELEGRAM_CHAT_ID` | Group/channel ID | @getidsbot |

### Optional - Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Set to `production` |
| `PORT` | `3000` | Server port (auto-set by host) |
| `OPENAI_MODEL` | `gpt-4-turbo-preview` | OpenAI model to use |
| `OPENAI_MAX_TOKENS` | `500` | Max tokens per response |

---

## Troubleshooting

### Database Connection Issues

**Error**: `Unable to connect to database`

**Solution**:
```bash
# Verify DATABASE_URL is set
railway variables

# Test connection
railway run node -e "require('./models/index.js').sequelize.authenticate().then(() => console.log('Connected!')).catch(e => console.error(e))"
```

### OpenAI API Errors

**Error**: `Invalid API key`

**Solution**:
- Verify key starts with `sk-`
- Check billing in OpenAI dashboard
- Ensure no extra spaces in environment variable

### Discord Bot Not Responding

**Error**: Bot doesn't react to questions

**Solution**:
1. Check bot is online in Discord
2. Verify "Message Content Intent" is enabled
3. Ensure bot has channel permissions
4. Check logs: `railway logs` or Render logs

### WebSocket Connection Failed

**Error**: Dashboard shows "Reconnecting..."

**Solution**:
- Check CORS settings in `server.js`
- Verify `FRONTEND_URL` matches actual domain
- Check browser console for errors

### Memory Issues (Render Free Tier)

**Error**: App crashes with out of memory

**Solution**:
- Reduce `OPENAI_MAX_TOKENS` to 300
- Limit feed to 10 items: modify `routes/feed.js`
- Upgrade to paid tier

---

## Scaling Considerations

### For High Traffic

1. **Increase Database Connections**
```javascript
// models/index.js
pool: {
  max: 20,  // Increase from 5
  min: 5
}
```

2. **Add Redis for Caching**
```bash
railway add redis
```

3. **Enable Database Indexes**
All critical indexes are already defined in models.

4. **Use CDN for Static Assets**
Consider serving `public/` from CDN.

### For Multiple Communities

- Deploy separate instances per community
- Or add `community_id` to database schema
- Configure multiple Discord/Telegram bots

---

## Monitoring

### Railway

- View logs: `railway logs`
- Metrics: Available in Railway dashboard
- Alerts: Set up in project settings

### Render

- View logs: Render dashboard → Logs tab
- Metrics: Dashboard shows CPU, memory, requests
- Alerts: Configure in Notifications settings

### Custom Monitoring

Add monitoring service:
```bash
npm install @sentry/node
```

Configure in `server.js`:
```javascript
const Sentry = require('@sentry/node');
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

---

## Backup & Recovery

### Database Backups

**Railway**: Automatic backups included

**Render**: Automatic backups on paid plans

**Manual Backup**:
```bash
railway run pg_dump $DATABASE_URL > backup.sql
```

**Restore**:
```bash
railway run psql $DATABASE_URL < backup.sql
```

---

## Security Checklist

- [x] Change default admin password
- [x] Use strong JWT secret
- [x] Enable HTTPS (automatic on Railway/Render)
- [x] Rate limiting enabled
- [x] Helmet security headers
- [ ] Add authentication to sensitive endpoints
- [ ] Rotate API keys regularly
- [ ] Monitor for suspicious activity

---

## Cost Estimates

### Railway

- **Hobby Plan**: $5/month (includes 500 hours)
- **PostgreSQL**: $5/month (1GB storage)
- **Estimated Total**: $10/month

### Render

- **Free Tier**: $0 (with limitations)
- **Starter**: $7/month
- **PostgreSQL**: $7/month
- **Estimated Total**: $14/month (paid) or $0 (free with limits)

### Additional Costs

- **OpenAI API**: ~$0.01-0.10 per request (GPT-4)
- **Domain**: $10-15/year (optional)

---

## Support

If you encounter issues:

1. Check logs first
2. Verify all environment variables
3. Test endpoints with curl
4. Review this guide
5. Open GitHub issue with logs

Happy deploying! 🚀
