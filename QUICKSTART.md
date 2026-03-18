# Quick Start Guide

Get your Community Intelligence Platform running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL installed and running
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

Create a PostgreSQL database:

```bash
# Using psql
createdb community_intel

# Or using PostgreSQL client
psql -U postgres
CREATE DATABASE community_intel;
\q
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add minimum required variables:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/community_intel
OPENAI_API_KEY=sk-your-openai-api-key-here
JWT_SECRET=your-random-secret-key
```

**Generate a secure JWT secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Initialize Database

```bash
# Run migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### 5. Start the Server

```bash
# Development mode (auto-reload)
npm run dev

# Or production mode
npm start
```

### 6. Open Your Browser

```
http://localhost:3000
```

You should see the Community Intelligence dashboard! 🎉

**Default Login:**
- Email: `admin@example.com`
- Password: `admin123`

⚠️ Change this password immediately!

## Next Steps

### Add Discord Integration (Optional)

1. **Create Discord Bot**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create new application
   - Go to Bot section → Create bot
   - Copy bot token

2. **Configure Bot**
   - Enable "Message Content Intent" in bot settings
   - Invite bot to your server with these permissions:
     - Read Messages
     - Send Messages
     - Read Message History

3. **Add to .env**
   ```env
   DISCORD_BOT_TOKEN=your-bot-token
   DISCORD_GUILD_ID=your-server-id
   DISCORD_CHANNEL_ID=your-channel-id
   ```

4. **Get IDs**
   - Enable Developer Mode in Discord (User Settings → Advanced)
   - Right-click server → Copy ID (Guild ID)
   - Right-click channel → Copy ID (Channel ID)

5. **Restart Server**
   ```bash
   npm run dev
   ```

6. **Test**
   - Send a question in your Discord channel: `How does staking work?`
   - Bot should react with 👀
   - Check dashboard for the question

### Add Telegram Integration (Optional)

1. **Create Bot**
   - Message [@BotFather](https://t.me/botfather)
   - Send: `/newbot`
   - Follow instructions
   - Copy bot token

2. **Get Chat ID**
   - Add bot to your group/channel
   - Message [@getidsbot](https://t.me/getidsbot) in the group
   - Copy the chat ID

3. **Add to .env**
   ```env
   TELEGRAM_BOT_TOKEN=your-bot-token
   TELEGRAM_CHAT_ID=your-chat-id
   ```

4. **Restart and Test**

### Upload Knowledge Documents

Add your project documentation:

```bash
# Create knowledge directory
mkdir -p knowledge

# Add your documents
cp ~/path/to/whitepaper.pdf knowledge/
cp ~/path/to/docs.md knowledge/
```

Or use the API:

```bash
curl -X POST http://localhost:3000/api/knowledge/upload \
  -F "file=@whitepaper.pdf" \
  -F "type=whitepaper"
```

### Configure Automation Rules

1. Open dashboard at `http://localhost:3000`
2. Navigate to "Automation Rules"
3. Toggle rules on/off:
   - ✅ Auto-reply: Staking
   - ✅ FAQ Generator
   - ✅ Low Confidence Alert
   - ⚠️ Auto-publish (off by default - enable when confident)

## Testing the System

### Test Question Flow

1. **Simulate Discord question:**
   ```bash
   curl -X POST http://localhost:3000/api/questions \
     -H "Content-Type: application/json" \
     -d '{
       "question": "What is the token supply?",
       "platform": "manual"
     }'
   ```

2. **Check dashboard** - Question should appear in feed

3. **Wait 5-10 seconds** - AI response should appear

4. **Approve response** - Click "Approve" button

### Test Token Intelligence

1. Go to right panel "Token Intelligence"
2. Type: `How does governance work?`
3. Press Enter
4. AI should respond with answer

### Test WebSocket Connection

- Dashboard shows "Community Intelligence Online" (green dot)
- New questions appear without refresh
- Live metrics update automatically

## Troubleshooting

### "Unable to connect to database"

```bash
# Check PostgreSQL is running
pg_isready

# Or start it
brew services start postgresql  # macOS
sudo service postgresql start   # Linux
```

### "Invalid OpenAI API key"

- Verify key starts with `sk-`
- Check for extra spaces
- Ensure billing is set up in OpenAI account

### "Port 3000 already in use"

```bash
# Change port in .env
PORT=3001
```

Or kill the process:
```bash
lsof -ti:3000 | xargs kill
```

### Discord bot offline

- Check bot token is correct
- Verify "Message Content Intent" is enabled
- Ensure bot has channel permissions
- Check server logs for errors

### AI responses not appearing

1. Check OpenAI API key
2. View server logs for errors
3. Check database has knowledge documents
4. Verify question contains a `?`

## Common Commands

```bash
# Start development server
npm run dev

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# View logs
tail -f logs/server.log

# Reset database (careful!)
npm run db:migrate && npm run db:seed
```

## File Structure

```
community-intelligence-platform/
├── public/              # Frontend files
│   ├── index.html      # Main dashboard
│   └── app.js          # Client-side JS
├── models/             # Database models
├── routes/             # API endpoints
├── services/           # Business logic
│   ├── aiService.js    # OpenAI integration
│   ├── discordBot.js   # Discord integration
│   └── telegramBot.js  # Telegram integration
├── scripts/            # Utility scripts
├── server.js           # Main server file
└── .env                # Configuration
```

## Default Data

After seeding, you'll have:

- **4 automation rules** (configure in dashboard)
- **3 sample knowledge documents** (add more for better AI)
- **1 admin user** (change password!)

## Performance Tips

### For Better AI Responses

1. Upload comprehensive documentation
2. Use specific titles for knowledge docs
3. Keep content well-structured
4. Test with common user questions

### For Faster Response Times

1. Use GPT-3.5 for lower latency:
   ```env
   OPENAI_MODEL=gpt-3.5-turbo
   ```

2. Reduce max tokens:
   ```env
   OPENAI_MAX_TOKENS=300
   ```

3. Add database indexes (already included)

## Development Workflow

```bash
# 1. Make changes to code
vim server.js

# 2. Server auto-reloads (in dev mode)

# 3. Test in browser
open http://localhost:3000

# 4. Check logs
# Server logs show in terminal

# 5. Commit changes
git add .
git commit -m "Add feature"
```

## Ready to Deploy?

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment guide to Railway or Render!

---

Need help? Check:
- [README.md](./README.md) - Full documentation
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide
- GitHub Issues - Report problems

Happy building! 🚀
