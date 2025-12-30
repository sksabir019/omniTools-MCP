# 🛠️ OmniTools MCP Server

A comprehensive Model Context Protocol (MCP) server that provides AI assistants with access to weather, finance, news, utilities, and productivity tools. Built with TypeScript and designed for seamless integration with Claude Desktop and other MCP clients.

## 🌟 Features

### 🌦 Weather & Environment (4 tools)
- **Current Weather** - Real-time weather conditions for any location
- **Weather Forecast** - 7-day weather predictions
- **Air Quality Index (AQI)** - Air pollution levels by coordinates
- **Sunrise/Sunset** - Solar times and twilight information

### 💱 Finance & Currency (3 tools)
- **Currency Exchange** - Real-time exchange rates for 150+ currencies
- **Cryptocurrency Prices** - Live crypto market data (BTC, ETH, etc.)
- **Stock Quotes** - Real-time stock market data for any ticker

### 🌍 General Utilities (3 tools)
- **World Time** - Current time in any timezone
- **News Headlines** - Latest news by category and country
- **Places Search** - Find restaurants, landmarks, and locations

### 📊 Productivity & Knowledge (3 tools)
- **Unit Conversion** - Convert length, weight, temperature, volume
- **Dictionary** - Word definitions, synonyms, and examples
- **Math Calculator** - Evaluate complex mathematical expressions

### 📚 Resources (4 data streams)
- Live weather data stream
- Financial markets overview
- Breaking news headlines
- World timezone information

### 💬 Prompts (4 workflows)
- **Daily Briefing** - Weather, news, and markets in one summary
- **Travel Planner** - Trip planning with weather, time, currency
- **Market Watch** - Monitor stocks and crypto
- **Quick Convert** - Fast unit and currency conversions

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- API keys (see Configuration section)

## 🚀 Quick Start

### Option 1: Docker (Recommended) 🐳

The easiest way to get started - no Node.js installation required!

**Using pre-built Docker image:**
```bash
# 1. Pull the image
docker pull shazam007/omnitools-mcp:latest

# 2. Create .env file with your API keys
cat > .env << EOF
OPENWEATHER_API_KEY=your_key_here
NEWS_API_KEY=your_key_here
ALPHA_VANTAGE_API_KEY=your_key_here
EOF

# 3. Run the container
docker run -it --rm --env-file .env shazam007/omnitools-mcp:latest
```

**Using Docker Compose (from source):**
```bash
# 1. Clone and create .env file
git clone <your-repo-url>
cd omniTools-MCP
cp .env.example .env

# 2. Add your API keys to .env (optional)
# nano .env

# 3. Start with Docker Compose
docker-compose up -d

# 4. View logs
docker-compose logs -f

# That's it! Server is running and ready to use.
```

**What you get:**
- ✅ No local Node.js installation needed
- ✅ Consistent environment across all systems
- ✅ Automatic restarts on failure
- ✅ Isolated from host system
- ✅ Easy to update and manage

**Using the Docker image in Claude Desktop:**
```json
{
  "mcpServers": {
    "omnitools": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "--env-file", "/absolute/path/to/.env",
        "shazam007/omnitools-mcp:latest"
      ]
    }
  }
}
```

**Pull from Docker Hub:**
```bash
# Pull the image
docker pull shazam007/omnitools-mcp:latest

# Run with your .env file
docker run -it --rm --env-file .env shazam007/omnitools-mcp:latest

# Or with docker-compose (see docker-compose.yml)
docker-compose up -d
```

➡️ **Full Docker Guide:** See [DOCKER_GUIDE.md](DOCKER_GUIDE.md) for advanced usage, publishing, and troubleshooting.

➡️ **AWS Deployment:** See [AWS_DEPLOYMENT.md](AWS_DEPLOYMENT.md) for deploying to AWS and accessing via URL.

---

### Option 2: Local Development Setup

```bash
# 1. Clone and Install
cd omniTools-MCP
npm install
npm run build
```

### Get API Keys (Free Tiers Available)

Most APIs offer generous free tiers:

| Service | Purpose | Free Tier | Sign Up |
|---------|---------|-----------|---------|
| OpenWeatherMap | Weather & AQI | 1,000 calls/day | [openweathermap.org](https://openweathermap.org/api) |
| NewsAPI | News headlines | 100 requests/day | [newsapi.org](https://newsapi.org/register) |
| Alpha Vantage | Stocks | 25 requests/day | [alphavantage.co](https://www.alphavantage.co/support/#api-key) |

**Note:** The following services **don't require API keys**:
- Currency exchange (exchangerate-api.com)
- Cryptocurrency prices (coingecko.com)
- Stock quotes (Yahoo Finance fallback)
- Dictionary (dictionaryapi.dev)
- World time (worldtimeapi.org)
- Sunrise/sunset (sunrise-sunset.org)
- Places search (OpenStreetMap)

### Configure Environment

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
OPENWEATHER_API_KEY=your_key_here
NEWS_API_KEY=your_key_here
ALPHA_VANTAGE_API_KEY=your_key_here
# Google Places is optional
GOOGLE_PLACES_API_KEY=
```

**You can start using the server immediately without any API keys!** Many tools work without authentication. Add keys only when you need those specific features.

## 🔧 Configuration

### Claude Desktop

Add to your Claude Desktop config file:

**MacOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "omnitools": {
      "command": "node",
      "args": ["/absolute/path/to/omniTools-MCP/dist/index.js"],
      "env": {
        "OPENWEATHER_API_KEY": "your_key_here",
        "NEWS_API_KEY": "your_key_here",
        "ALPHA_VANTAGE_API_KEY": "your_key_here"
      }
    }
  }
}
```

### Other MCP Clients

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["/path/to/omniTools-MCP/dist/index.js"],
  env: {
    OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY,
    NEWS_API_KEY: process.env.NEWS_API_KEY,
  }
});

const client = new Client({
  name: "my-client",
  version: "1.0.0"
}, {
  capabilities: {}
});

await client.connect(transport);
```

## 📖 Usage Examples

### Weather Tools

```typescript
// Current weather
{
  "name": "get_current_weather",
  "arguments": {
    "location": "San Francisco"
  }
}

// 5-day forecast
{
  "name": "get_weather_forecast",
  "arguments": {
    "location": "Tokyo",
    "days": 5
  }
}

// Air quality
{
  "name": "get_air_quality",
  "arguments": {
    "lat": 51.5074,
    "lon": -0.1278
  }
}
```

### Finance Tools

```typescript
// Currency exchange
{
  "name": "get_currency_exchange",
  "arguments": {
    "from": "USD",
    "to": "EUR",
    "amount": 100
  }
}

// Crypto price
{
  "name": "get_crypto_price",
  "arguments": {
    "symbol": "bitcoin"
  }
}

// Stock quote
{
  "name": "get_stock_quote",
  "arguments": {
    "symbol": "AAPL"
  }
}
```

### Utility Tools

```typescript
// World time
{
  "name": "get_world_time",
  "arguments": {
    "timezone": "America/New_York"
  }
}

// News headlines
{
  "name": "get_news_headlines",
  "arguments": {
    "category": "technology",
    "country": "us"
  }
}

// Unit conversion
{
  "name": "convert_units",
  "arguments": {
    "value": 100,
    "from": "kg",
    "to": "lb"
  }
}
```

### Productivity Tools

```typescript
// Dictionary
{
  "name": "get_dictionary_definition",
  "arguments": {
    "word": "serendipity"
  }
}

// Math calculation
{
  "name": "calculate_math",
  "arguments": {
    "expression": "sqrt(144) + sin(pi/2) * 10"
  }
}
```

### Using Resources

```typescript
// Read live weather data
const weather = await client.readResource({
  uri: "omnitools://weather/current"
});

// Read market data
const markets = await client.readResource({
  uri: "omnitools://finance/markets"
});
```

### Using Prompts

```typescript
// Daily briefing
const briefing = await client.getPrompt({
  name: "daily_briefing",
  arguments: {
    location: "London"
  }
});

// Travel planner
const travel = await client.getPrompt({
  name: "travel_planner",
  arguments: {
    destination: "Paris",
    home_currency: "USD"
  }
});
```

## 🗺️ Available Unit Conversions

| Category | Supported Conversions |
|----------|----------------------|
| **Length** | m ↔ ft, km ↔ mi, cm ↔ in |
| **Weight** | kg ↔ lb, g ↔ oz |
| **Temperature** | c ↔ f, c ↔ k, k ↔ c |
| **Volume** | l ↔ gal, ml ↔ floz |

## 📰 News Categories

- `general` - General news
- `business` - Business & finance
- `entertainment` - Entertainment
- `health` - Health news
- `science` - Science & research
- `sports` - Sports
- `technology` - Technology

## 🌍 Supported Countries (News)

US, GB, CA, AU, DE, FR, IT, ES, IN, JP, CN, BR, RU, and [more](https://newsapi.org/docs/endpoints/sources)

## 🔍 Troubleshooting

### "API key not configured" error

Some tools require API keys. If you see this error:
1. Get the required API key from the service
2. Add it to your `.env` file
3. Rebuild: `npm run build`
4. Restart Claude Desktop

### Rate Limiting

Free tier API limits:
- **OpenWeatherMap**: 60 calls/minute, 1,000/day
- **NewsAPI**: 100 requests/day
- **Alpha Vantage**: 25 requests/day
- **CoinGecko**: 10-50 calls/minute (no key needed)

If you hit limits, consider:
- Upgrading to paid tiers
- Implementing caching
- Spacing out requests

### Stock Quotes Not Working

If Alpha Vantage doesn't work:
1. The server automatically falls back to Yahoo Finance
2. Yahoo Finance is free and doesn't require API keys
3. Some international stocks may not be available

### Places Search

Without Google Places API:
- Uses OpenStreetMap Nominatim (free, no key)
- May have fewer results than Google
- Rate limit: 1 request/second

## 🛠️ Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode (auto-rebuild)
npm run dev

# Test the server
node dist/index.js
```

### Adding New Tools

1. Create the tool function in `src/index.ts`
2. Add tool definition to `ListToolsRequestSchema` handler
3. Add case to `CallToolRequestSchema` handler
4. Rebuild and test

Example:

```typescript
// 1. Create function
async function getMyNewTool(param: string) {
  // Implementation
  return { result: "data" };
}

// 2. Add to tool list
{
  name: "my_new_tool",
  description: "What this tool does",
  inputSchema: {
    type: "object",
    properties: {
      param: { type: "string", description: "Parameter description" }
    },
    required: ["param"]
  }
}

// 3. Add handler
case "my_new_tool":
  return { 
    content: [{ 
      type: "text", 
      text: JSON.stringify(await getMyNewTool(args.param), null, 2) 
    }] 
  };
```

## 📊 Tool Summary

| Category | Tools | API Key Required? |
|----------|-------|------------------|
| Weather | 4 | Yes (OpenWeatherMap) |
| Finance | 3 | Optional (works without) |
| Utilities | 3 | Partial (only news) |
| Productivity | 3 | No |
| **Total** | **13 tools** | **Mostly free!** |

## 🤝 Contributing

Contributions welcome! Ideas:
- Add more weather providers
- Implement travel/flight APIs
- Add translation tools
- Add calendar/reminder features
- Improve error handling
- Add caching layer

## 📄 License

MIT

## 🔗 Related Links

- [Model Context Protocol](https://modelcontextprotocol.io)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Claude Desktop](https://claude.ai/download)

## ⚠️ Important Notes

- This server makes external API calls - respect rate limits
- Never commit `.env` file with real API keys
- Some services have usage quotas on free tiers
- Tools may return errors if APIs are down
- Cryptocurrency and stock prices are for informational purposes only

---

##  Logging & Monitoring

### Structured Logging (Winston)

All operations are logged with different levels:

```bash
# Set log level via environment variable
export LOG_LEVEL=debug  # debug, info, warn, error
npm start
```

**Log Files:**
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only

**Log Format:**
```
2025-12-29 10:30:45:123 info: Tool called: get_current_weather
2025-12-29 10:30:45:456 info: Tool success: get_current_weather (333ms)
2025-12-29 10:30:46:789 error: Tool error: get_weather_forecast
```

### What Gets Logged

✅ **Info Level:**
- Server startup and shutdown
- Tool calls with arguments
- Tool execution time
- API calls to external services

⚠️ **Warning Level:**
- Validation errors
- Rate limit warnings
- Deprecated features

❌ **Error Level:**
- API failures
- Invalid configurations
- Unhandled exceptions

### Monitoring Best Practices

1. **Regular Log Review:** Check `logs/error.log` daily
2. **Disk Space:** Rotate logs with `logrotate` or similar
3. **API Quotas:** Monitor usage to avoid hitting limits
4. **Response Times:** Track slow API calls

---

## 🔒 Input Validation (Zod)

All tool inputs are validated using Zod schemas:

**Benefits:**
- ✅ Type-safe inputs
- ✅ Clear error messages
- ✅ Prevents invalid API calls
- ✅ Security against injection attacks

**Example Validation Error:**
```json
{
  "error": "Validation Error: amount: Amount must be positive, from: Currency code must be 3 characters"
}
```

**Validation Rules:**
- Location names: Non-empty strings
- Coordinates: Valid lat/lon ranges (-90 to 90, -180 to 180)
- Currency codes: Exactly 3 characters
- Amounts: Positive numbers
- Dates: YYYY-MM-DD format
- Math expressions: Valid syntax

---

## 🎉 Getting Started Checklist

- [ ] Clone repository
- [ ] Run `npm install`
- [ ] Copy `.env.example` to `.env`
- [ ] Add API keys (optional, but recommended)
- [ ] Run `npm run build`
- [ ] Configure Claude Desktop or Docker
- [ ] Restart Claude Desktop (or start Docker container)
- [ ] Test with: "What's the weather in London?"
- [ ] Check logs in `logs/` directory
- [ ] Explore other tools!

---

**Made with ❤️ for the MCP community**

**Features:**
- ✅ Input validation with Zod
- ✅ Structured logging with Winston
- ✅ Docker & Docker Compose support
- ✅ Multi-stage builds for production
- ✅ Health checks & monitoring
- ✅ Non-root container user
- ✅ Production-ready architecture

For issues, questions, or suggestions, please open an issue on GitHub.