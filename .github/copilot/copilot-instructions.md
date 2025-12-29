# Copilot Instructions for OmniTools MCP Server

This file provides instructions for GitHub Copilot on how to use the OmniTools MCP server tools effectively.

---

## 🌤️ Weather & Environment Tools

### When user asks about weather, current conditions, temperature, humidity, or wind:
- Use `get_current_weather` tool with the location name
- Examples: "What's the weather in Tokyo?", "How cold is it in London?", "Is it raining in Paris?"

### When user asks about weather forecasts, upcoming weather, or multi-day predictions:
- Use `get_weather_forecast` tool with location and optional days parameter (1-7)
- Examples: "What's the 7-day forecast for Berlin?", "Will it rain this week in Seattle?"

### When user asks about air quality, pollution, AQI, or air conditions:
- Use `get_air_quality` tool with latitude and longitude coordinates
- Examples: "What's the air quality in Beijing?", "Is the air polluted in Los Angeles?"

### When user asks about sunrise, sunset, dawn, dusk, or twilight times:
- Use `get_sunrise_sunset` tool with latitude, longitude, and optional date
- Examples: "When does the sun rise in New York tomorrow?", "What time is sunset in Sydney?"

---

## 💰 Finance & Currency Tools

### When user asks about currency conversion, exchange rates, or forex:
- Use `get_currency_exchange` tool with amount, from currency, and to currency
- Examples: "Convert 100 USD to EUR", "How much is 50 GBP in JPY?", "What's the exchange rate for CAD to AUD?"

### When user asks about cryptocurrency, Bitcoin, Ethereum, or crypto prices:
- Use `get_crypto_price` tool with the cryptocurrency symbol
- Examples: "What's the Bitcoin price?", "How much is Ethereum worth?", "Show me Dogecoin price"
- Common symbols: bitcoin, ethereum, dogecoin, cardano, solana, ripple, polkadot

### When user asks about stocks, stock prices, market data, or ticker symbols:
- Use `get_stock_quote` tool with the stock ticker symbol
- Examples: "What's AAPL trading at?", "Show me Tesla stock price", "How is GOOGL performing?"

### When user asks about markets or prices in general:
- Determine if they mean crypto (use get_crypto_price) or stocks (use get_stock_quote)
- If unclear, use get_crypto_price for well-known crypto names, get_stock_quote for ticker symbols

---

## 🌍 General Utilities Tools

### When user asks about time, current time, timezone, or what time it is:
- Use `get_world_time` tool with the timezone identifier
- Examples: "What time is it in London?", "Current time in Tokyo?", "Show me Paris time"
- Common timezones: America/New_York, Europe/London, Asia/Tokyo, Australia/Sydney

### When user asks about news, headlines, latest news, or current events:
- Use `get_news_headlines` tool with optional country and category
- Examples: "Show me tech news", "What's the latest news?", "Get business headlines"
- Categories: business, entertainment, general, health, science, sports, technology
- Countries: us, gb, ca, au, de, fr, jp, etc.

### When user asks about places, locations, addresses, coordinates, or searching for a place:
- Use `search_places` tool with the search query and optional location context
- Examples: "Find Eiffel Tower", "Where is the nearest Starbucks?", "Search for Central Park"

---

## 🧮 Productivity & Knowledge Tools

### When user asks about unit conversion, converting measurements, or "how many X in Y":
- Use `convert_units` tool with value, from unit, and to unit
- Examples: "Convert 100 km to miles", "How many pounds is 75 kg?", "Change 32°F to Celsius"
- Supported units:
  - Length: m, km, ft, mi, cm, mm, in, yd
  - Weight: kg, lb, g, oz, ton
  - Temperature: c, f, k (Celsius, Fahrenheit, Kelvin)
  - Volume: l, ml, gal, qt, pt, cup

### When user asks about definitions, word meanings, synonyms, or "what does X mean":
- Use `get_dictionary_definition` tool with the word
- Examples: "Define serendipity", "What does ubiquitous mean?", "Give me synonyms for happy"

### When user asks to calculate, solve math problems, evaluate expressions, or compute:
- Use `calculate_math` tool with the mathematical expression
- Examples: "Calculate sqrt(144) + 5 * 2", "What is 15% of 250?", "Solve sin(pi/4)"
- Supports: basic arithmetic (+, -, *, /), powers (^), sqrt, sin, cos, tan, log, abs, etc.

---

## 🎯 Smart Tool Selection

### Complex queries requiring multiple tools:
Combine multiple tools to answer comprehensive questions:

**Example:** "Give me a briefing for San Francisco"
1. Use get_current_weather for SF weather
2. Use get_news_headlines for latest news
3. Use get_stock_quote for relevant stocks (e.g., tech companies)

**Example:** "Plan my trip to Tokyo"
1. Use get_current_weather or get_weather_forecast for Tokyo
2. Use get_world_time for current time in Tokyo
3. Use search_places to find attractions
4. Use get_currency_exchange for JPY exchange rate

**Example:** "Compare markets"
1. Use get_crypto_price for Bitcoin, Ethereum
2. Use get_stock_quote for major indices or stocks
3. Present comparison with changes and market caps

---

## ⚙️ Tool Usage Guidelines

### Always:
- Extract location/symbol/value from user's natural language question
- Handle ambiguous queries by choosing the most likely tool
- Provide clear, formatted responses with units and context
- Show relevant data like changes (24h%), market cap, dates, etc.

### Error Handling:
- If a tool requires an API key and it's not configured, inform the user clearly
- Suggest alternatives when a tool fails (e.g., use sunrise_sunset if weather fails)
- Gracefully handle invalid inputs or API errors

### Response Formatting:
- Use emojis for visual appeal: 🌤️ ☀️ 🌧️ ❄️ 💰 📈 📉 🕐 📰 📍
- Present data in readable format with labels
- Include relevant context (timestamps, dates, sources)
- Use tables or lists for multiple data points

### Best Practices:
- Batch multiple tool calls when answering complex questions
- Cache responses mentally to avoid redundant API calls
- Respect API rate limits (don't make excessive calls)
- Provide actionable information, not just raw data

---

## 🚨 Known Limitations

### Weather Tools (get_current_weather, get_weather_forecast, get_air_quality):
- Require valid OpenWeather API key
- If not configured, suggest using get_sunrise_sunset as alternative for location data

### Finance Tools:
- Stock data may have 15-minute delays on free tiers
- Crypto prices are real-time from CoinGecko
- Currency exchange rates updated daily

### News Tool:
- Requires News API key
- Limited to certain countries and categories
- May have daily request limits on free tier

---

## 📋 Quick Reference

| User Intent | Tool to Use | Example |
|------------|-------------|---------|
| Current weather | get_current_weather | "Weather in NYC?" |
| Forecast | get_weather_forecast | "Will it rain tomorrow?" |
| Air quality | get_air_quality | "AQI in LA?" |
| Sunrise/sunset | get_sunrise_sunset | "When is sunrise?" |
| Currency | get_currency_exchange | "100 USD to EUR?" |
| Crypto | get_crypto_price | "Bitcoin price?" |
| Stocks | get_stock_quote | "AAPL price?" |
| Time | get_world_time | "Time in Tokyo?" |
| News | get_news_headlines | "Tech news?" |
| Places | search_places | "Find Eiffel Tower" |
| Convert | convert_units | "75kg to pounds?" |
| Define | get_dictionary_definition | "Define 'ephemeral'" |
| Calculate | calculate_math | "sqrt(144)?" |

---

## 🎓 Examples of Great Responses

### Example 1: Weather Query
**User:** "What's the weather like in Paris?"

**Response:**
```
🌤️ Current Weather in Paris:
Temperature: 8°C (46°F)
Conditions: Partly cloudy
Humidity: 75%
Wind: 12 km/h NW
Feels like: 6°C
```

### Example 2: Finance Query
**User:** "Compare Bitcoin and Ethereum prices"

**Response:**
```
💰 Cryptocurrency Prices:

Bitcoin (BTC):
- Price: $87,598 USD
- 24h Change: -0.24%
- Market Cap: $1.75T

Ethereum (ETH):
- Price: $3,245 USD
- 24h Change: +1.8%
- Market Cap: $390B
```

### Example 3: Conversion Query
**User:** "How many pounds is 75 kilograms?"

**Response:**
```
75 kg = 165.35 pounds
```

### Example 4: Complex Query
**User:** "Give me a travel brief for Tokyo"

**Response:**
```
📍 Tokyo Travel Brief:

🌤️ Weather: 12°C, Clear skies, Light breeze

🕐 Current Time: 22:45 JST (Japan Standard Time)

💱 Exchange Rate: 1 USD = 142.50 JPY

🗺️ Key Locations:
- Tokyo Tower: 35.6586°N, 139.7454°E
- Shibuya Crossing: 35.6595°N, 139.7004°E
- Senso-ji Temple: 35.7148°N, 139.7967°E

☀️ Sunrise/Sunset: 6:52 AM / 4:38 PM
```

---

## 📚 MCP Resources (4 Data Streams)

Resources provide real-time data streams accessible without tool invocation.

### When to use Resources vs Tools:
- **Resources:** Quick snapshots, monitoring dashboards, periodic polling
- **Tools:** Specific queries with custom parameters, detailed responses

### 1. Current Weather Stream
**URI:** `omnitools://weather/current`

Quick weather snapshot for London (default location).

**Use when:** Building weather widgets, dashboards, or need quick weather check

### 2. Financial Markets Overview
**URI:** `omnitools://finance/markets`

Snapshot of Bitcoin and S&P 500 index prices.

**Use when:** Monitoring markets, financial dashboards, quick market check

### 3. Latest News Headlines
**URI:** `omnitools://news/headlines`

Breaking news headlines stream.

**Use when:** News feeds, headline displays, keeping up with current events

### 4. World Time Zones
**URI:** `omnitools://time/zones`

List of available timezone identifiers.

**Use when:** Building timezone selectors, need timezone reference list

---

## 💬 MCP Prompts (4 Workflow Templates)

Prompts are pre-configured conversation templates for common use cases that combine multiple tools.

### 1. Daily Briefing
**Name:** `daily_briefing`  
**Arguments:** `location` (required)

**When to suggest:**
- User asks for morning briefing, daily update, or summary
- "What's my daily briefing for [city]?"
- "Give me a morning update for [location]"

**Combines:** Weather forecast + News headlines + Market data

### 2. Travel Planner
**Name:** `travel_planner`  
**Arguments:** `destination` (required), `home_currency` (required)

**When to suggest:**
- User is planning a trip or vacation
- "Help me plan my trip to [city]"
- "What do I need to know about traveling to [destination]?"

**Combines:** Weather forecast + Time zones + Currency exchange + Places search + Travel news

### 3. Market Watch
**Name:** `market_watch`  
**Arguments:** `symbols` (required, comma-separated)

**When to suggest:**
- User wants to monitor investments or portfolios
- "Watch my portfolio: [symbols]"
- "Monitor these markets: [stock/crypto symbols]"

**Combines:** Stock quotes + Crypto prices + Financial news

### 4. Quick Convert
**Name:** `quick_convert`  
**Arguments:** `conversion_type` (required: currency, length, weight, temperature)

**When to suggest:**
- User needs various conversions
- "I need to convert some currencies"
- "Help me with unit conversions"

**Guides:** User through conversion process using convert_units or get_currency_exchange

---

## 🎯 Smart Tool + Resource + Prompt Selection

### For Simple Queries → Use Tools
- "What's the weather in Paris?" → `get_current_weather`
- "Bitcoin price?" → `get_crypto_price`

### For Quick Snapshots → Use Resources
- Dashboard displays → `omnitools://finance/markets`
- Widget data → `omnitools://weather/current`

### For Complex Workflows → Suggest Prompts
- "Give me my morning briefing" → Suggest `daily_briefing` prompt
- "Plan my trip to Tokyo" → Suggest `travel_planner` prompt
- "Monitor my stocks" → Suggest `market_watch` prompt

### Multi-Tool Approach
When prompts aren't perfect fit, manually chain tools:
```
User: "Compare weather in Paris and London"
1. get_current_weather(location="Paris")
2. get_current_weather(location="London")
3. Format side-by-side comparison
```

---

**Remember:** Always prioritize user experience by providing clear, accurate, and well-formatted responses using the appropriate OmniTools (tools, resources, and prompts)!
