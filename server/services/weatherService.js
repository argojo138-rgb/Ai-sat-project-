const axios = require('axios');
const logger = require('../utils/logger');

const deriveDisasterFlags = (temp, humidity, windSpeedMs, rainMm, conditionMain) => {
  const warnings = [];
  const windKmh = Math.round((windSpeedMs || 0) * 3.6);
  if (rainMm >= 35 || /heavy rain|thunderstorm/i.test(conditionMain)) {
    warnings.push({
      type: 'Flood Warning',
      severity: rainMm >= 60 ? 'critical' : 'high',
      message: `Heavy precipitation (${rainMm} mm/h) detected. Flash flood risk in low-lying sectors.`,
    });
  }
  if (windKmh >= 62) {
    warnings.push({
      type: 'Cyclone Alert',
      severity: windKmh >= 90 ? 'critical' : 'high',
      message: `Sustained gale-force winds at ${windKmh} km/h. Secure coastal and elevated structures.`,
    });
  }
  if (/thunderstorm|squall/i.test(conditionMain)) {
    warnings.push({
      type: 'Severe Storm',
      severity: 'medium',
      message: 'Active convective storm cells with lightning and gusty squalls.',
    });
  }
  return warnings;
};

const getFallbackWeather = (lat = 19.076, lng = 72.8777) => {
  const seed = Math.abs(Math.sin(lat * 12.9898 + lng * 78.233));
  const rainMm = Number((12 + seed * 48).toFixed(1));
  const windSpeedMs = Number((6 + seed * 14).toFixed(1));
  const temp = Number((26 + (1 - seed) * 6).toFixed(1));
  const humidity = Math.round(72 + seed * 24);
  const conditionMain = rainMm > 35 ? 'Thunderstorm' : rainMm > 18 ? 'Rain' : 'Clouds';

  const now = Date.now();
  const forecast = Array.from({ length: 5 }).map((_, idx) => {
    const daySeed = Math.abs(Math.sin((lat + idx) * 9.1 + lng * 3.7));
    const dayRain = Number((8 + daySeed * 52).toFixed(1));
    return {
      date: new Date(now + (idx + 1) * 86400000).toISOString().split('T')[0],
      tempMin: Number((24 + daySeed * 2).toFixed(1)),
      tempMax: Number((30 + (1 - daySeed) * 4).toFixed(1)),
      humidity: Math.round(70 + daySeed * 25),
      windKmh: Math.round((5 + daySeed * 15) * 3.6),
      rainMm: dayRain,
      condition: dayRain > 35 ? 'Heavy Rain' : dayRain > 18 ? 'Moderate Rain' : 'Cloudy',
      riskLevel: dayRain > 40 ? 'High' : dayRain > 22 ? 'Moderate' : 'Low',
    };
  });

  return {
    source: 'aegis-telemetry-simulator',
    location: { lat: Number(lat), lng: Number(lng), name: 'Sector Command Grid' },
    current: {
      temp,
      feelsLike: Number((temp + 2.4).toFixed(1)),
      humidity,
      pressure: Math.round(1004 - seed * 12),
      windSpeedMs,
      windKmh: Math.round(windSpeedMs * 3.6),
      rainMm,
      visibilityKm: Number((10 - seed * 6).toFixed(1)),
      condition: conditionMain,
      description:
        rainMm > 35
          ? 'Heavy monsoon squalls with localized flooding risk'
          : 'Overcast skies with intermittent rainfall',
    },
    warnings: deriveDisasterFlags(temp, humidity, windSpeedMs, rainMm, conditionMain),
    forecast,
  };
};

const getWeatherByCoords = async (lat = 19.076, lng = 72.8777) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return getFallbackWeather(lat, lng);
  }

  try {
    const [currentRes, forecastRes] = await Promise.all([
      axios.get('https://api.openweathermap.org/data/2.5/weather', {
        params: { lat, lon: lng, appid: apiKey, units: 'metric' },
        timeout: 5000,
      }),
      axios.get('https://api.openweathermap.org/data/2.5/forecast', {
        params: { lat, lon: lng, appid: apiKey, units: 'metric' },
        timeout: 5000,
      }),
    ]);

    const c = currentRes.data;
    const rainMm = c.rain?.['1h'] || c.rain?.['3h'] || 0;
    const windSpeedMs = c.wind?.speed || 0;
    const conditionMain = c.weather?.[0]?.main || 'Clear';

    // Aggregate 3-hour forecast into 5 daily summaries
    const dailyMap = {};
    for (const item of forecastRes.data.list || []) {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyMap[date]) {
        dailyMap[date] = {
          temps: [],
          humidities: [],
          winds: [],
          rains: [],
          conditions: [],
        };
      }
      dailyMap[date].temps.push(item.main.temp);
      dailyMap[date].humidities.push(item.main.humidity);
      dailyMap[date].winds.push((item.wind?.speed || 0) * 3.6);
      dailyMap[date].rains.push(item.rain?.['3h'] || 0);
      dailyMap[date].conditions.push(item.weather?.[0]?.main || 'Clear');
    }

    const forecast = Object.entries(dailyMap)
      .slice(0, 5)
      .map(([date, d]) => {
        const totalRain = Number(d.rains.reduce((a, b) => a + b, 0).toFixed(1));
        return {
          date,
          tempMin: Number(Math.min(...d.temps).toFixed(1)),
          tempMax: Number(Math.max(...d.temps).toFixed(1)),
          humidity: Math.round(d.humidities.reduce((a, b) => a + b, 0) / d.humidities.length),
          windKmh: Math.round(Math.max(...d.winds)),
          rainMm: totalRain,
          condition: d.conditions[Math.floor(d.conditions.length / 2)],
          riskLevel: totalRain > 35 ? 'High' : totalRain > 15 ? 'Moderate' : 'Low',
        };
      });

    return {
      source: 'openweathermap',
      location: { lat: Number(lat), lng: Number(lng), name: c.name || 'Monitored Sector' },
      current: {
        temp: c.main.temp,
        feelsLike: c.main.feels_like,
        humidity: c.main.humidity,
        pressure: c.main.pressure,
        windSpeedMs,
        windKmh: Math.round(windSpeedMs * 3.6),
        rainMm,
        visibilityKm: Number(((c.visibility || 10000) / 1000).toFixed(1)),
        condition: conditionMain,
        description: c.weather?.[0]?.description || conditionMain,
      },
      warnings: deriveDisasterFlags(c.main.temp, c.main.humidity, windSpeedMs, rainMm, conditionMain),
      forecast,
    };
  } catch (err) {
    logger.warn(`OpenWeatherMap fallback triggered: ${err.message}`);
    return getFallbackWeather(lat, lng);
  }
};

module.exports = { getWeatherByCoords };
