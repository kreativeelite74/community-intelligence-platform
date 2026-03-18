# Community Intelligence Platform

A Web3 Community Intelligence Dashboard with AI-powered real-time monitoring, automatic question answering, and community analytics.

## Features

- **Real-time Community Monitoring**: Monitor Discord and Telegram channels 24/7
- **AI-Powered Responses**: Automatic question answering using OpenAI GPT-4
- **Knowledge Base**: Train the AI on your whitepapers, documentation, and FAQs
- **Sentiment Analysis**: Track community mood and engagement
- **Automation Rules**: Auto-publish high-confidence answers, generate FAQs
- **Mobile Responsive**: Works seamlessly on desktop, tablet, and mobile
- **WebSocket Updates**: Live feed updates without page refresh
- **Analytics Dashboard**: Track metrics, response times, and top questions

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Real-time**: Socket.IO (WebSockets)
- **Database**: PostgreSQL with Sequelize ORM
- **AI**: OpenAI GPT-4
- **Integrations**: Discord.js, Telegraf (Telegram)
- **Authentication**: JWT, bcryptjs

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database
- OpenAI API key
- (Optional) Discord bot token
- (Optional) Telegram bot token

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd community-intelligence-platform
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
# Required
DATABASE_URL=postgresql://user:password@localhost:5432/community_intel
OPENAI_API_KEY=sk-your-openai-key
JWT_SECRET=your-secret-key

# Optional (for Discord integration)
DISCORD_BOT_TOKEN=your-discord-bot-token
DISCORD_GUILD_ID=your-guild-id
DISCORD_CHANNEL_ID=your-channel-id

# Optional (for Telegram integration)
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_CHAT_ID=your-chat-id
```

4. **Run database migrations**
```bash
npm run db:migrate
```

5. **Start the server**
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

6. **Open your browser**
```
http://localhost:3000
```

## Deployment

### Deploy to Railway

1. **Install Railway CLI**
```bash
npm install -g @railway/cli
```

2. **Login to Railway**
```bash
railway login
```

3. **Initialize project**
```bash
railway init
```

4. **Add PostgreSQL database**
```bash
railway add postgresql
```

5. **Set environment variables**
```bash
railway variables set OPENAI_API_KEY=sk-your-key
railway variables set JWT_SECRET=your-secret
railway variables set NODE_ENV=production
```

6. **Deploy**
```bash
railway up
```

Your app will be live at: `https://your-app.up.railway.app`

### Deploy to Render

1. **Push code to GitHub**

2. **Create new Web Service on Render**
   - Connect your GitHub repository
   - Render will auto-detect the `render.yaml` configuration

3. **Set environment variables** in Render dashboard:
   - `OPENAI_API_KEY`
   - `DISCORD_BOT_TOKEN` (optional)
   - `TELEGRAM_BOT_TOKEN` (optional)

4. **Deploy**
   - Render will automatically create the PostgreSQL database
   - Your app will be live at: `https://your-app.onrender.com`

## Configuration

### Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create new application
3. Go to "Bot" section and create bot
4. Copy bot token to `.env`
5. Enable "Message Content Intent" in bot settings
6. Invite bot to your server with permissions:
   - Read Messages
   - Send Messages
   - Read Message History
7. Copy your Guild ID and Channel ID to `.env`

### Telegram Bot Setup

1. Message [@BotFather](https://t.me/botfather) on Telegram
2. Create new bot with `/newbot`
3. Copy bot token to `.env`
4. Add bot to your group/channel
5. Get chat ID using [@getidsbot](https://t.me/getidsbot)
6. Add chat ID to `.env`

### Knowledge Base

Upload documents to train the AI:

1. Place documents in `./knowledge/` directory
2. Supported formats: .txt, .md, .pdf
3. Or use the API:

```bash
curl -X POST http://localhost:3000/api/knowledge/upload \
  -F "file=@whitepaper.pdf" \
  -F "type=whitepaper"
```

## API Endpoints

### Metrics
- `GET /api/metrics` - Get dashboard metrics

### Feed
- `GET /api/feed?limit=20&offset=0` - Get question feed

### Questions
- `POST /api/questions/:id/approve` - Approve and publish answer
- `PUT /api/questions/:id/edit` - Edit AI response
- `POST /api/questions/:id/pin-faq` - Add to FAQ
- `POST /api/questions/:id/create-guide` - Create guide from Q&A

### Automation
- `GET /api/automation/rules` - List automation rules
- `PUT /api/automation/rules/:id` - Update rule
- `POST /api/automation/rules` - Create new rule
- `DELETE /api/automation/rules/:id` - Delete rule

### Token Intelligence
- `POST /api/token/query` - Query AI about token

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

## WebSocket Events

### Client → Server
- No client-to-server events required (read-only dashboard)

### Server → Client
- `newQuestion` - New question from community
- `aiResponse` - AI generated response
- `metricsUpdate` - Updated dashboard metrics

## Database Schema

### Questions
- `id`, `question`, `response`, `confidence`
- `username`, `platform`, `status`
- `published`, `sources`, `metadata`

### AutomationRules
- `id`, `name`, `description`, `type`
- `enabled`, `config`, `priority`

### KnowledgeDocuments
- `id`, `title`, `content`, `type`
- `source`, `embedding`, `active`

### FAQs
- `id`, `question`, `answer`, `category`
- `order`, `active`

### Guides
- `id`, `title`, `content`, `steps`
- `category`, `published`

## Troubleshooting

### Database connection fails
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Ensure database exists: `createdb community_intel`

### Discord bot not responding
- Verify bot token is correct
- Check "Message Content Intent" is enabled
- Ensure bot has channel permissions

### AI responses failing
- Verify OpenAI API key is valid
- Check API quota/billing
- Review server logs for errors

### WebSocket not connecting
- Check CORS settings in `server.js`
- Verify firewall allows WebSocket connections
- Check browser console for errors

## Mobile Responsive Design

The interface automatically adapts to screen sizes:

- **Desktop (1200px+)**: Full 3-panel layout
- **Tablet (768px-1200px)**: 2-panel layout (hides insights panel)
- **Mobile (<768px)**: Single column with hamburger menu

## Performance Optimization

- WebSocket for real-time updates (no polling)
- Database indexes on frequently queried fields
- Rate limiting (100 requests per 15 minutes)
- Compression middleware
- Connection pooling for database

## Security Features

- JWT authentication
- Bcrypt password hashing
- Helmet.js security headers
- Rate limiting
- CORS protection
- SQL injection prevention (Sequelize ORM)
- XSS protection

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit pull request

## License

MIT License

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review API endpoint docs above

---

Built with ❤️ for Web3 communities
