#!/usr/bin/env node
import "dotenv/config";
import express from "express";
import cors from "cors";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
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

const app = express();
const PORT = parseInt(process.env.PORT || "3000");
const HOST = process.env.HOST || "0.0.0.0";

// API Configuration
const API_KEYS = {
  openWeather: process.env.OPENWEATHER_API_KEY || "",
  news: process.env.NEWS_API_KEY || "",
  googlePlaces: process.env.GOOGLE_PLACES_API_KEY || "",
  alphaVantage: process.env.ALPHA_VANTAGE_API_KEY || "",
};

// Import all tool functions
import {
  getCurrentWeather,
  getWeatherForecast,
  getAirQuality,
  getSunriseSunset,
  getCurrencyExchange,
  getCryptoPrice,
  getStockQuote,
  getWorldTime,
  getNewsHeadlines,
  searchPlaces,
  convertUnits,
  getDictionaryDefinition,
  calculateMath,
} from "./tools.js";

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    uptime: process.uptime()
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    name: "OmniTools MCP Server",
    version: "1.0.0",
    transport: "SSE",
    endpoints: {
      health: "/health",
      sse: "/sse"
    },
    documentation: "https://github.com/yourrepo/omnitools-mcp"
  });
});

// Create MCP server instance for each SSE connection
function createMcpServer() {
  const server = new Server(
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

  // Register handlers (copy from index.ts)
  // List tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "get_current_weather",
          description: "Get current weather conditions for a location",
          inputSchema: {
            type: "object",
            properties: {
              location: { type: "string", description: "City name or location" },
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
              location: { type: "string", description: "City name" },
              days: { type: "number", description: "Days (1-7)" },
            },
            required: ["location"],
          },
        },
        {
          name: "calculate_math",
          description: "Evaluate mathematical expressions",
          inputSchema: {
            type: "object",
            properties: {
              expression: { type: "string", description: "Math expression" },
            },
            required: ["expression"],
          },
        },
      ],
    };
  });

  // Call tool
  server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
    const startTime = Date.now();
    const { name, arguments: args } = request.params;
    
    logToolCall(name, args);
    
    try {
      let result;
      
      switch (name) {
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

  // List resources
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return { resources: [] };
  });

  // Read resource
  server.setRequestHandler(ReadResourceRequestSchema, async () => {
    return { contents: [] };
  });

  // List prompts
  server.setRequestHandler(ListPromptsRequestSchema, async () => {
    return { prompts: [] };
  });

  // Get prompt
  server.setRequestHandler(GetPromptRequestSchema, async () => {
    return { messages: [] };
  });

  return server;
}

// MCP SSE endpoint
app.get("/sse", async (req, res) => {
  logger.info("📡 New SSE connection from:", req.ip);
  logger.info("📋 Request headers:", JSON.stringify(req.headers, null, 2));
  
  try {
    // Create a new server instance for this connection
    const server = createMcpServer();
    
    logger.info("🔧 Creating SSE transport...");
    
    // Create transport
    const transport = new SSEServerTransport("/message", res);
    
    logger.info("🔌 Connecting server to transport...");
    
    // Connect server to transport
    await server.connect(transport);
    
    logger.info("✅ SSE client connected and handshake complete");
    
    // Clean up on disconnect
    res.on("close", () => {
      logger.info("🔌 SSE client disconnected");
    });
  } catch (error: any) {
    logger.error("❌ SSE connection error:", error.message);
    logger.error("Stack:", error.stack);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to establish SSE connection" });
    }
  }
});

// MCP message endpoint
app.post("/message", async (req, res) => {
  res.status(200).send();
});

// Start server
app.listen(PORT, HOST, () => {
  logger.info(`🚀 OmniTools MCP HTTP Server starting...`);
  logger.info(`🌐 Server running on http://${HOST}:${PORT}`);
  logger.info(`📡 SSE endpoint: http://${HOST}:${PORT}/sse`);
  logger.info(`🏥 Health check: http://${HOST}:${PORT}/health`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  logger.info("⚠️ SIGTERM received, shutting down gracefully...");
  process.exit(0);
});

process.on("SIGINT", () => {
  logger.info("⚠️ SIGINT received, shutting down gracefully...");
  process.exit(0);
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    name: "OmniTools MCP Server",
    version: "1.0.0",
    transport: "SSE",
    endpoints: {
      health: "/health",
      sse: "/sse",
      message: "/message"
    },
    documentation: "https://github.com/yourrepo/omnitools-mcp"
  });
});

// Start server
app.listen(PORT, HOST, () => {
  logger.info(`🚀 OmniTools MCP HTTP Server starting...`);
  logger.info(`🌐 Server running on http://${HOST}:${PORT}`);
  logger.info(`📡 SSE endpoint: http://${HOST}:${PORT}/sse`);
  logger.info(`🏥 Health check: http://${HOST}:${PORT}/health`);
  logger.info(`📝 Log level: ${process.env.LOG_LEVEL || "info"}`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  logger.info("⚠️ SIGTERM received, shutting down gracefully...");
  process.exit(0);
});

process.on("SIGINT", () => {
  logger.info("⚠️ SIGINT received, shutting down gracefully...");
  process.exit(0);
});
