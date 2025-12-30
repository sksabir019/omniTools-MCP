#!/usr/bin/env node
import "dotenv/config";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";
import { evaluate } from "mathjs";
import { z } from "zod";
import { logger, logToolCall, logToolSuccess, logToolError, logValidationError, logApiCall } from "./logger.js";
import * as schemas from "./schemas.js";

// API Configuration
const API_KEYS = {
  openWeather: process.env.OPENWEATHER_API_KEY || "",
  news: process.env.NEWS_API_KEY || "",
  googlePlaces: process.env.GOOGLE_PLACES_API_KEY || "",
  alphaVantage: process.env.ALPHA_VANTAGE_API_KEY || "",
};

// Log startup
logger.info("🚀 OmniTools MCP Server starting...");
logger.info(`📝 Log level: ${process.env.LOG_LEVEL || "info"}`);

// Create server instance
export const server = new Server(
  {
    name: "omnitools-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
);

// ========================================
// 🌦 WEATHER & ENVIRONMENT TOOLS
// ========================================

async function getCurrentWeather(location: string) {
  const startTime = Date.now();
  logApiCall("OpenWeather", "weather");
  
  if (!API_KEYS.openWeather) {
    throw new Error("OpenWeather API key not configured");
  }
  
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${API_KEYS.openWeather}&units=metric`;
  const response = await axios.get(url);
  const data = response.data;
  
  logger.debug(`Weather data fetched for ${location} in ${Date.now() - startTime}ms`);
  
  return {
    location: data.name,
    country: data.sys.country,
    temperature: data.main.temp,
    feels_like: data.main.feels_like,
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    description: data.weather[0].description,
    wind_speed: data.wind.speed,
    clouds: data.clouds.all,
  };
}

async function getWeatherForecast(location: string, days: number = 7) {
  if (!API_KEYS.openWeather) {
    throw new Error("OpenWeather API key not configured");
  }
  
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(location)}&appid=${API_KEYS.openWeather}&units=metric&cnt=${days * 8}`;
  const response = await axios.get(url);
  const data = response.data;
  
  // Group by day
  const dailyForecasts: any[] = [];
  const grouped = new Map();
  
  data.list.forEach((item: any) => {
    const date = item.dt_txt.split(' ')[0];
    if (!grouped.has(date)) {
      grouped.set(date, []);
    }
    grouped.get(date).push(item);
  });
  
  grouped.forEach((items, date) => {
    const temps = items.map((i: any) => i.main.temp);
    dailyForecasts.push({
      date,
      temp_min: Math.min(...temps),
      temp_max: Math.max(...temps),
      description: items[0].weather[0].description,
      humidity: items[0].main.humidity,
    });
  });
  
  return {
    location: data.city.name,
    country: data.city.country,
    forecast: dailyForecasts.slice(0, days),
  };
}

async function getAirQuality(lat: number, lon: number) {
  if (!API_KEYS.openWeather) {
    throw new Error("OpenWeather API key not configured");
  }
  
  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEYS.openWeather}`;
  const response = await axios.get(url);
  const data = response.data;
  
  const aqi = data.list[0].main.aqi;
  const aqiLevels = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
  
  return {
    aqi_index: aqi,
    aqi_level: aqiLevels[aqi - 1] || "Unknown",
    components: data.list[0].components,
    timestamp: new Date(data.list[0].dt * 1000).toISOString(),
  };
}

async function getSunriseSunset(lat: number, lon: number, date?: string) {
  const dateParam = date || new Date().toISOString().split('T')[0];
  const url = `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&date=${dateParam}&formatted=0`;
  const response = await axios.get(url);
  const data = response.data.results;
  
  return {
    sunrise: data.sunrise,
    sunset: data.sunset,
    solar_noon: data.solar_noon,
    day_length: data.day_length,
    civil_twilight_begin: data.civil_twilight_begin,
    civil_twilight_end: data.civil_twilight_end,
  };
}

// ========================================
// 💱 FINANCE & CURRENCY TOOLS
// ========================================

async function getCurrencyExchange(from: string, to: string, amount: number = 1) {
  const url = `https://api.exchangerate-api.com/v4/latest/${from.toUpperCase()}`;
  const response = await axios.get(url);
  const rate = response.data.rates[to.toUpperCase()];
  
  if (!rate) {
    throw new Error(`Currency ${to} not found`);
  }
  
  return {
    from: from.toUpperCase(),
    to: to.toUpperCase(),
    rate,
    amount,
    converted: amount * rate,
    timestamp: response.data.date,
  };
}

async function getCryptoPrice(symbol: string) {
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${symbol.toLowerCase()}&vs_currencies=usd,eur,btc&include_24hr_change=true&include_market_cap=true`;
  const response = await axios.get(url);
  const data = response.data[symbol.toLowerCase()];
  
  if (!data) {
    throw new Error(`Cryptocurrency ${symbol} not found`);
  }
  
  return {
    symbol: symbol.toLowerCase(),
    price_usd: data.usd,
    price_eur: data.eur,
    price_btc: data.btc,
    change_24h: data.usd_24h_change,
    market_cap: data.usd_market_cap,
  };
}

async function getStockQuote(symbol: string) {
  if (!API_KEYS.alphaVantage) {
    // Fallback to Yahoo Finance alternative
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol.toUpperCase()}`;
    const response = await axios.get(url);
    const data = response.data.chart.result[0];
    const meta = data.meta;
    const quote = data.indicators.quote[0];
    
    return {
      symbol: symbol.toUpperCase(),
      price: meta.regularMarketPrice,
      change: meta.regularMarketPrice - meta.previousClose,
      change_percent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100,
      open: quote.open[quote.open.length - 1],
      high: meta.regularMarketDayHigh,
      low: meta.regularMarketDayLow,
      volume: meta.regularMarketVolume,
      market_cap: meta.marketCap,
    };
  }
  
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEYS.alphaVantage}`;
  const response = await axios.get(url);
  const quote = response.data["Global Quote"];
  
  return {
    symbol: quote["01. symbol"],
    price: parseFloat(quote["05. price"]),
    change: parseFloat(quote["09. change"]),
    change_percent: quote["10. change percent"],
    open: parseFloat(quote["02. open"]),
    high: parseFloat(quote["03. high"]),
    low: parseFloat(quote["04. low"]),
    volume: parseInt(quote["06. volume"]),
  };
}

// ========================================
// 🌍 GENERAL UTILITIES TOOLS
// ========================================

async function getWorldTime(timezone: string) {
  const url = `https://worldtimeapi.org/api/timezone/${encodeURIComponent(timezone)}`;
  const response = await axios.get(url);
  const data = response.data;
  
  return {
    timezone: data.timezone,
    datetime: data.datetime,
    utc_offset: data.utc_offset,
    day_of_week: data.day_of_week,
    day_of_year: data.day_of_year,
    week_number: data.week_number,
  };
}

async function getNewsHeadlines(category: string = "general", country: string = "us") {
  if (!API_KEYS.news) {
    throw new Error("News API key not configured");
  }
  
  const url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&apiKey=${API_KEYS.news}`;
  const response = await axios.get(url);
  
  return {
    total_results: response.data.totalResults,
    articles: response.data.articles.slice(0, 10).map((article: any) => ({
      title: article.title,
      description: article.description,
      source: article.source.name,
      url: article.url,
      published_at: article.publishedAt,
    })),
  };
}

async function searchPlaces(query: string, location?: string) {
  if (!API_KEYS.googlePlaces) {
    // Fallback to OpenStreetMap Nominatim
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=10`;
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'OmniTools-MCP-Server/1.0' }
    });
    
    return {
      results: response.data.map((place: any) => ({
        name: place.display_name,
        lat: parseFloat(place.lat),
        lon: parseFloat(place.lon),
        type: place.type,
        class: place.class,
      })),
    };
  }
  
  // Google Places API implementation would go here
  throw new Error("Google Places API not implemented yet");
}

// ========================================
// 📊 PRODUCTIVITY & KNOWLEDGE TOOLS
// ========================================

async function convertUnits(value: number, from: string, to: string) {
  // Unit conversion mappings
  const conversions: any = {
    // Length
    'm_to_ft': 3.28084,
    'ft_to_m': 0.3048,
    'km_to_mi': 0.621371,
    'mi_to_km': 1.60934,
    'cm_to_in': 0.393701,
    'in_to_cm': 2.54,
    
    // Weight
    'kg_to_lb': 2.20462,
    'lb_to_kg': 0.453592,
    'g_to_oz': 0.035274,
    'oz_to_g': 28.3495,
    
    // Temperature
    'c_to_f': (v: number) => (v * 9/5) + 32,
    'f_to_c': (v: number) => (v - 32) * 5/9,
    'c_to_k': (v: number) => v + 273.15,
    'k_to_c': (v: number) => v - 273.15,
    
    // Volume
    'l_to_gal': 0.264172,
    'gal_to_l': 3.78541,
    'ml_to_floz': 0.033814,
    'floz_to_ml': 29.5735,
  };
  
  const key = `${from.toLowerCase()}_to_${to.toLowerCase()}`;
  const conversion = conversions[key];
  
  if (!conversion) {
    throw new Error(`Conversion from ${from} to ${to} not supported`);
  }
  
  const result = typeof conversion === 'function' ? conversion(value) : value * conversion;
  
  return {
    original_value: value,
    original_unit: from,
    converted_value: result,
    converted_unit: to,
  };
}

async function getDictionaryDefinition(word: string) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  const response = await axios.get(url);
  const data = response.data[0];
  
  return {
    word: data.word,
    phonetic: data.phonetic || "",
    meanings: data.meanings.map((m: any) => ({
      part_of_speech: m.partOfSpeech,
      definitions: m.definitions.slice(0, 3).map((d: any) => ({
        definition: d.definition,
        example: d.example || "",
        synonyms: d.synonyms || [],
      })),
    })),
  };
}

async function calculateMath(expression: string) {
  try {
    const result = evaluate(expression);
    return {
      expression,
      result,
      type: typeof result,
    };
  } catch (error: any) {
    throw new Error(`Math error: ${error.message}`);
  }
}

// ========================================
// TOOL HANDLERS
// ========================================

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      // Weather & Environment
      {
        name: "get_current_weather",
        description: "Get current weather conditions for a location",
        inputSchema: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description: "City name or location (e.g., 'London', 'New York, US')",
            },
          },
          required: ["location"],
        },
      },
      {
        name: "get_weather_forecast",
        description: "Get weather forecast for up to 7 days",
        inputSchema: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description: "City name or location",
            },
            days: {
              type: "number",
              description: "Number of days (1-7, default: 7)",
            },
          },
          required: ["location"],
        },
      },
      {
        name: "get_air_quality",
        description: "Get Air Quality Index (AQI) for coordinates",
        inputSchema: {
          type: "object",
          properties: {
            lat: { type: "number", description: "Latitude" },
            lon: { type: "number", description: "Longitude" },
          },
          required: ["lat", "lon"],
        },
      },
      {
        name: "get_sunrise_sunset",
        description: "Get sunrise, sunset, and twilight times",
        inputSchema: {
          type: "object",
          properties: {
            lat: { type: "number", description: "Latitude" },
            lon: { type: "number", description: "Longitude" },
            date: { type: "string", description: "Date (YYYY-MM-DD, optional)" },
          },
          required: ["lat", "lon"],
        },
      },
      
      // Finance & Currency
      {
        name: "get_currency_exchange",
        description: "Get real-time currency exchange rates",
        inputSchema: {
          type: "object",
          properties: {
            from: { type: "string", description: "Source currency code (e.g., USD)" },
            to: { type: "string", description: "Target currency code (e.g., EUR)" },
            amount: { type: "number", description: "Amount to convert (default: 1)" },
          },
          required: ["from", "to"],
        },
      },
      {
        name: "get_crypto_price",
        description: "Get cryptocurrency prices and market data",
        inputSchema: {
          type: "object",
          properties: {
            symbol: { type: "string", description: "Crypto symbol (e.g., bitcoin, ethereum)" },
          },
          required: ["symbol"],
        },
      },
      {
        name: "get_stock_quote",
        description: "Get stock market quote for a ticker symbol",
        inputSchema: {
          type: "object",
          properties: {
            symbol: { type: "string", description: "Stock ticker symbol (e.g., AAPL, GOOGL)" },
          },
          required: ["symbol"],
        },
      },
      
      // General Utilities
      {
        name: "get_world_time",
        description: "Get current time for any timezone",
        inputSchema: {
          type: "object",
          properties: {
            timezone: { type: "string", description: "Timezone (e.g., America/New_York, Europe/London)" },
          },
          required: ["timezone"],
        },
      },
      {
        name: "get_news_headlines",
        description: "Get latest news headlines",
        inputSchema: {
          type: "object",
          properties: {
            category: { type: "string", description: "Category: business, entertainment, general, health, science, sports, technology" },
            country: { type: "string", description: "Country code (e.g., us, gb, default: us)" },
          },
          required: [],
        },
      },
      {
        name: "search_places",
        description: "Search for places, restaurants, landmarks",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Search query (e.g., 'restaurants near me', 'Eiffel Tower')" },
            location: { type: "string", description: "Location context (optional)" },
          },
          required: ["query"],
        },
      },
      
      // Productivity & Knowledge
      {
        name: "convert_units",
        description: "Convert between different units (length, weight, temperature, volume)",
        inputSchema: {
          type: "object",
          properties: {
            value: { type: "number", description: "Value to convert" },
            from: { type: "string", description: "From unit (e.g., m, ft, kg, lb, c, f)" },
            to: { type: "string", description: "To unit" },
          },
          required: ["value", "from", "to"],
        },
      },
      {
        name: "get_dictionary_definition",
        description: "Get word definitions, synonyms, and examples",
        inputSchema: {
          type: "object",
          properties: {
            word: { type: "string", description: "Word to look up" },
          },
          required: ["word"],
        },
      },
      {
        name: "calculate_math",
        description: "Evaluate mathematical expressions and calculations",
        inputSchema: {
          type: "object",
          properties: {
            expression: { type: "string", description: "Math expression (e.g., '2 + 2', 'sqrt(16)', 'sin(pi/2)')" },
          },
          required: ["expression"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
  const startTime = Date.now();
  const { name, arguments: args } = request.params;
  
  logToolCall(name, args);
  
  try {
    if (!args) {
      throw new Error("Missing arguments");
    }

    let result;
    
    switch (name) {
      // Weather & Environment
      case "get_current_weather": {
        const validated = schemas.getCurrentWeatherSchema.parse(args);
        result = await getCurrentWeather(validated.location);
        break;
      }
      case "get_weather_forecast": {
        const validated = schemas.getWeatherForecastSchema.parse(args);
        result = await getWeatherForecast(validated.location, validated.days);
        break;
      }
      case "get_air_quality": {
        const validated = schemas.getAirQualitySchema.parse(args);
        result = await getAirQuality(validated.lat, validated.lon);
        break;
      }
      case "get_sunrise_sunset": {
        const validated = schemas.getSunriseSunsetSchema.parse(args);
        result = await getSunriseSunset(validated.lat, validated.lon, validated.date);
        break;
      }
      
      // Finance & Currency
      case "get_currency_exchange": {
        const validated = schemas.getCurrencyExchangeSchema.parse(args);
        result = await getCurrencyExchange(validated.from, validated.to, validated.amount);
        break;
      }
      case "get_crypto_price": {
        const validated = schemas.getCryptoPriceSchema.parse(args);
        result = await getCryptoPrice(validated.symbol);
        break;
      }
      case "get_stock_quote": {
        const validated = schemas.getStockQuoteSchema.parse(args);
        result = await getStockQuote(validated.symbol);
        break;
      }
      
      // General Utilities
      case "get_world_time": {
        const validated = schemas.getWorldTimeSchema.parse(args);
        result = await getWorldTime(validated.timezone);
        break;
      }
      case "get_news_headlines": {
        const validated = schemas.getNewsHeadlinesSchema.parse(args);
        result = await getNewsHeadlines(validated.category, validated.country);
        break;
      }
      case "search_places": {
        const validated = schemas.searchPlacesSchema.parse(args);
        result = await searchPlaces(validated.query, validated.location);
        break;
      }
      
      // Productivity & Knowledge
      case "convert_units": {
        const validated = schemas.convertUnitsSchema.parse(args);
        result = await convertUnits(validated.value, validated.from, validated.to);
        break;
      }
      case "get_dictionary_definition": {
        const validated = schemas.getDictionaryDefinitionSchema.parse(args);
        result = await getDictionaryDefinition(validated.word);
        break;
      }
      case "calculate_math": {
        const validated = schemas.calculateMathSchema.parse(args);
        result = await calculateMath(validated.expression);
        break;
      }
      
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
    
    logToolSuccess(name, Date.now() - startTime);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      logValidationError(name, error.issues);
      return {
        content: [{ 
          type: "text", 
          text: `Validation Error: ${error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ')}` 
        }],
        isError: true,
      };
    }
    
    logToolError(name, error);
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

// ========================================
// RESOURCES HANDLER
// ========================================

server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: "omnitools://weather/current",
        name: "Current Weather Data Stream",
        description: "Real-time weather information",
        mimeType: "application/json",
      },
      {
        uri: "omnitools://finance/markets",
        name: "Financial Markets Overview",
        description: "Stock indices and crypto prices",
        mimeType: "application/json",
      },
      {
        uri: "omnitools://news/headlines",
        name: "Latest News Headlines",
        description: "Breaking news from around the world",
        mimeType: "application/json",
      },
      {
        uri: "omnitools://time/zones",
        name: "World Time Zones",
        description: "Available timezone information",
        mimeType: "application/json",
      },
    ],
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request: any) => {
  const { uri } = request.params;
  
  try {
    if (uri === "omnitools://weather/current") {
      const weather = await getCurrentWeather("London");
      return {
        contents: [{
          uri,
          mimeType: "application/json",
          text: JSON.stringify(weather, null, 2),
        }],
      };
    }
    
    if (uri === "omnitools://finance/markets") {
      const [btc, sp500] = await Promise.all([
        getCryptoPrice("bitcoin"),
        getStockQuote("SPY").catch(() => ({ error: "Market data unavailable" })),
      ]);
      return {
        contents: [{
          uri,
          mimeType: "application/json",
          text: JSON.stringify({ bitcoin: btc, sp500 }, null, 2),
        }],
      };
    }
    
    if (uri === "omnitools://news/headlines") {
      const news = await getNewsHeadlines();
      return {
        contents: [{
          uri,
          mimeType: "application/json",
          text: JSON.stringify(news, null, 2),
        }],
      };
    }
    
    if (uri === "omnitools://time/zones") {
      const zones = [
        "America/New_York", "America/Los_Angeles", "America/Chicago",
        "Europe/London", "Europe/Paris", "Europe/Berlin",
        "Asia/Tokyo", "Asia/Shanghai", "Asia/Dubai",
        "Australia/Sydney", "Pacific/Auckland"
      ];
      return {
        contents: [{
          uri,
          mimeType: "application/json",
          text: JSON.stringify({ timezones: zones }, null, 2),
        }],
      };
    }
    
    throw new Error(`Unknown resource: ${uri}`);
  } catch (error: any) {
    throw new Error(`Failed to read resource ${uri}: ${error.message}`);
  }
});

// ========================================
// PROMPTS HANDLER
// ========================================

server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "daily_briefing",
        description: "Get a comprehensive daily briefing with weather, news, and markets",
        arguments: [
          {
            name: "location",
            description: "Your location for weather",
            required: true,
          },
        ],
      },
      {
        name: "travel_planner",
        description: "Plan your trip with weather, time zones, and currency info",
        arguments: [
          {
            name: "destination",
            description: "Destination city",
            required: true,
          },
          {
            name: "home_currency",
            description: "Your home currency code",
            required: true,
          },
        ],
      },
      {
        name: "market_watch",
        description: "Monitor stocks and crypto prices",
        arguments: [
          {
            name: "symbols",
            description: "Comma-separated stock/crypto symbols",
            required: true,
          },
        ],
      },
      {
        name: "quick_convert",
        description: "Quick unit and currency conversions",
        arguments: [
          {
            name: "conversion_type",
            description: "Type: currency, length, weight, temperature",
            required: true,
          },
        ],
      },
    ],
  };
});

server.setRequestHandler(GetPromptRequestSchema, async (request: any) => {
  const { name, arguments: args } = request.params;
  
  switch (name) {
    case "daily_briefing":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please provide my daily briefing for ${args?.location}:
1. Current weather and 3-day forecast
2. Top 5 news headlines
3. Bitcoin and major stock indices
4. Anything notable happening today`,
            },
          },
        ],
      };
    
    case "travel_planner":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Help me plan my trip to ${args?.destination}:
1. Current weather and week forecast
2. Current time and timezone info
3. Currency exchange rate from ${args?.home_currency}
4. Popular places to visit
5. Any travel advisories or news`,
            },
          },
        ],
      };
    
    case "market_watch":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Monitor these markets: ${args?.symbols}
Provide:
1. Current prices
2. 24h change percentages
3. Brief market sentiment
4. Any relevant financial news`,
            },
          },
        ],
      };
    
    case "quick_convert":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `I need help with ${args?.conversion_type} conversions. What would you like to convert?`,
            },
          },
        ],
      };
    
    default:
      throw new Error(`Unknown prompt: ${name}`);
  }
});

// ========================================
// START SERVER
// ========================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("✅ OmniTools MCP Server running on stdio");
  logger.info("🔧 Server ready to accept connections");
}

main().catch((error) => {
  logger.error("❌ Fatal error:", error);
  process.exit(1);
});
