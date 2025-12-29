/**
 * Validation schemas for all MCP tool inputs using Zod
 */
import { z } from "zod";

// Weather & Environment Tools
export const getCurrentWeatherSchema = z.object({
  location: z.string().min(1, "Location is required"),
});

export const getWeatherForecastSchema = z.object({
  location: z.string().min(1, "Location is required"),
  days: z.number().int().min(1).max(7).optional().default(7),
});

export const getAirQualitySchema = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

export const getSunriseSunsetSchema = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

// Finance & Currency Tools
export const getCurrencyExchangeSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  from: z.string().length(3, "Currency code must be 3 characters").toUpperCase(),
  to: z.string().length(3, "Currency code must be 3 characters").toUpperCase(),
});

export const getCryptoPriceSchema = z.object({
  symbol: z.string().min(1, "Cryptocurrency symbol is required").toLowerCase(),
});

export const getStockQuoteSchema = z.object({
  symbol: z.string().min(1, "Stock symbol is required").toUpperCase(),
});

// General Utilities Tools
export const getWorldTimeSchema = z.object({
  timezone: z.string().min(1, "Timezone is required"),
});

export const getNewsHeadlinesSchema = z.object({
  country: z.string().length(2).toLowerCase().optional().default("us"),
  category: z.enum([
    "business",
    "entertainment",
    "general",
    "health",
    "science",
    "sports",
    "technology",
  ]).optional().default("general"),
});

export const searchPlacesSchema = z.object({
  query: z.string().min(1, "Search query is required"),
  location: z.string().optional(),
});

// Productivity & Knowledge Tools
export const convertUnitsSchema = z.object({
  value: z.number().refine((val) => val !== 0, "Value cannot be zero"),
  from: z.string().min(1, "From unit is required").toLowerCase(),
  to: z.string().min(1, "To unit is required").toLowerCase(),
});

export const getDictionaryDefinitionSchema = z.object({
  word: z.string().min(1, "Word is required").toLowerCase(),
});

export const calculateMathSchema = z.object({
  expression: z.string().min(1, "Mathematical expression is required"),
});

// Type exports for use in code
export type GetCurrentWeatherInput = z.infer<typeof getCurrentWeatherSchema>;
export type GetWeatherForecastInput = z.infer<typeof getWeatherForecastSchema>;
export type GetAirQualityInput = z.infer<typeof getAirQualitySchema>;
export type GetSunriseSunsetInput = z.infer<typeof getSunriseSunsetSchema>;
export type GetCurrencyExchangeInput = z.infer<typeof getCurrencyExchangeSchema>;
export type GetCryptoPriceInput = z.infer<typeof getCryptoPriceSchema>;
export type GetStockQuoteInput = z.infer<typeof getStockQuoteSchema>;
export type GetWorldTimeInput = z.infer<typeof getWorldTimeSchema>;
export type GetNewsHeadlinesInput = z.infer<typeof getNewsHeadlinesSchema>;
export type SearchPlacesInput = z.infer<typeof searchPlacesSchema>;
export type ConvertUnitsInput = z.infer<typeof convertUnitsSchema>;
export type GetDictionaryDefinitionInput = z.infer<typeof getDictionaryDefinitionSchema>;
export type CalculateMathInput = z.infer<typeof calculateMathSchema>;
