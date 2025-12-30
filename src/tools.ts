// Tool implementation functions
import axios from "axios";
import { evaluate } from "mathjs";

const API_KEYS = {
  openWeather: process.env.OPENWEATHER_API_KEY || "",
  news: process.env.NEWS_API_KEY || "",
  googlePlaces: process.env.GOOGLE_PLACES_API_KEY || "",
  alphaVantage: process.env.ALPHA_VANTAGE_API_KEY || "",
};

export async function getCurrentWeather(location: string) {
  if (!API_KEYS.openWeather) {
    throw new Error("OpenWeather API key not configured");
  }
  
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${API_KEYS.openWeather}&units=metric`;
  const response = await axios.get(url);
  const data = response.data;
  
  return {
    location: data.name,
    country: data.sys.country,
    temperature: data.main.temp,
    feels_like: data.main.feels_like,
    humidity: data.main.humidity,
    description: data.weather[0].description,
    wind_speed: data.wind.speed,
    timestamp: new Date(data.dt * 1000).toISOString(),
  };
}

export async function getWeatherForecast(location: string, days: number = 7) {
  if (!API_KEYS.openWeather) {
    throw new Error("OpenWeather API key not configured");
  }
  
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(location)}&appid=${API_KEYS.openWeather}&units=metric`;
  const response = await axios.get(url);
  const data = response.data;
  
  const dailyForecasts: any[] = [];
  const grouped = data.list.reduce((acc: any, item: any) => {
    const date = item.dt_txt.split(' ')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});
  
  Object.entries(grouped).forEach(([date, items]: [string, any]) => {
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

export async function getAirQuality(lat: number, lon: number) {
  throw new Error("Not implemented in minimal version");
}

export async function getSunriseSunset(lat: number, lon: number, date?: string) {
  throw new Error("Not implemented in minimal version");
}

export async function getCurrencyExchange(from: string, to: string, amount: number = 1) {
  throw new Error("Not implemented in minimal version");
}

export async function getCryptoPrice(symbol: string) {
  throw new Error("Not implemented in minimal version");
}

export async function getStockQuote(symbol: string) {
  throw new Error("Not implemented in minimal version");
}

export async function getWorldTime(timezone: string) {
  throw new Error("Not implemented in minimal version");
}

export async function getNewsHeadlines(category?: string, country?: string) {
  throw new Error("Not implemented in minimal version");
}

export async function searchPlaces(query: string, location?: string) {
  throw new Error("Not implemented in minimal version");
}

export async function convertUnits(value: number, from: string, to: string) {
  throw new Error("Not implemented in minimal version");
}

export async function getDictionaryDefinition(word: string) {
  throw new Error("Not implemented in minimal version");
}

export async function calculateMath(expression: string) {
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
