import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";

export async function registerRoutes(app: Express): Promise<Server> {
  // AQI Routes
  app.get("/api/aqi/current", async (req, res) => {
    try {
      const { lat, lng } = req.query;
      
      if (!lat || !lng) {
        return res.status(400).json({ error: "Latitude and longitude required" });
      }

      const AIRNOW_API_KEY = process.env.VITE_AIRNOW_API_KEY;
      if (!AIRNOW_API_KEY) {
        return res.status(500).json({ error: "AirNow API key not configured" });
      }

      const url = `https://www.airnowapi.org/aq/observation/latLong/current/?latitude=${lat}&longitude=${lng}&format=application/json&distance=25&API_KEY=${AIRNOW_API_KEY}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`AirNow API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data || data.length === 0) {
        return res.status(404).json({ error: "No AQI data available for this location" });
      }

      // Get the primary pollutant (usually first in array, or highest AQI)
      const primaryReading = data.reduce((prev: any, current: any) => 
        (current.AQI > prev.AQI) ? current : prev
      );

      const aqiData = {
        aqi: primaryReading.AQI,
        category: primaryReading.Category?.Name || "Unknown",
        pollutant: primaryReading.ParameterName || "PM2.5",
        city: primaryReading.ReportingArea || "Unknown",
        lat: parseFloat(lat as string),
        lng: parseFloat(lng as string),
        observedAt: new Date(primaryReading.DateObserved + " " + primaryReading.HourObserved + ":00"),
        reportingArea: primaryReading.ReportingArea,
        stateCode: primaryReading.StateCode,
        parameter: primaryReading.ParameterName,
        timestamp: new Date().toISOString(),
      };

      res.json(aqiData);
    } catch (error: any) {
      console.error("AQI fetch error:", error);
      res.status(500).json({ error: error.message || "Failed to fetch AQI data" });
    }
  });

  app.get("/api/aqi/forecast", async (req, res) => {
    try {
      const { lat, lng } = req.query;
      
      if (!lat || !lng) {
        return res.status(400).json({ error: "Latitude and longitude required" });
      }

      const AIRNOW_API_KEY = process.env.VITE_AIRNOW_API_KEY;
      if (!AIRNOW_API_KEY) {
        return res.status(500).json({ error: "AirNow API key not configured" });
      }

      const url = `https://www.airnowapi.org/aq/forecast/latLong/?latitude=${lat}&longitude=${lng}&format=application/json&distance=25&API_KEY=${AIRNOW_API_KEY}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`AirNow API error: ${response.status}`);
      }

      const data = await response.json();
      
      const forecasts = data.map((item: any) => ({
        date: new Date(item.DateForecast),
        aqi: item.AQI,
        category: item.Category?.Name || "Unknown",
        pollutant: item.ParameterName || "PM2.5",
      }));

      res.json(forecasts);
    } catch (error: any) {
      console.error("Forecast fetch error:", error);
      res.status(500).json({ error: error.message || "Failed to fetch forecast data" });
    }
  });

  app.get("/api/pollen/current", async (req, res) => {
    try {
      const { lat, lng } = req.query;
      
      if (!lat || !lng) {
        return res.status(400).json({ error: "Latitude and longitude required" });
      }

      // For MVP, return estimated pollen data based on season and location
      // In production, integrate with a pollen API like Ambee or similar
      const now = new Date();
      const month = now.getMonth(); // 0-11
      
      // Simple seasonal pollen estimation
      let index = 3; // default moderate
      let level = "moderate";
      let topAllergens = ["Grass", "Tree"];
      
      // Spring (Mar-May): High pollen
      if (month >= 2 && month <= 4) {
        index = 8;
        level = "high";
        topAllergens = ["Tree Pollen", "Grass", "Birch"];
      }
      // Summer (Jun-Aug): Moderate to high
      else if (month >= 5 && month <= 7) {
        index = 6;
        level = "moderate";
        topAllergens = ["Grass", "Ragweed"];
      }
      // Fall (Sep-Nov): Moderate
      else if (month >= 8 && month <= 10) {
        index = 5;
        level = "moderate";
        topAllergens = ["Ragweed", "Mold"];
      }
      // Winter (Dec-Feb): Low
      else {
        index = 2;
        level = "low";
        topAllergens = ["Indoor Allergens"];
      }

      const pollenData = {
        index,
        level,
        topAllergens,
        observedAt: new Date(),
      };

      res.json(pollenData);
    } catch (error: any) {
      console.error("Pollen fetch error:", error);
      res.status(500).json({ error: error.message || "Failed to fetch pollen data" });
    }
  });

  // Symptom Log Routes (Firestore operations handled on client via Firebase SDK)
  // These are proxy routes if you want server-side validation
  app.get("/api/logs", async (req, res) => {
    // Client will use Firebase SDK directly for real-time data
    res.json([]);
  });

  app.post("/api/logs", async (req, res) => {
    // Client will use Firebase SDK directly
    res.status(201).json({ success: true });
  });

  // Alert Routes (Firestore operations handled on client)
  app.get("/api/alerts", async (req, res) => {
    res.json([]);
  });

  app.post("/api/alerts", async (req, res) => {
    res.status(201).json({ success: true });
  });

  app.patch("/api/alerts/:id", async (req, res) => {
    res.json({ success: true });
  });

  app.post("/api/alerts/test", async (req, res) => {
    // This would normally send a test push notification via Firebase Cloud Messaging
    res.json({ sent: 1 });
  });

  // Location geocoding
  app.get("/api/location/geocode", async (req, res) => {
    try {
      const { query } = req.query;
      
      if (!query) {
        return res.status(400).json({ error: "Search query required" });
      }

      // Use OpenStreetMap Nominatim for geocoding
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query as string)}&format=json&limit=5`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Breezi-AQI-App'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Geocoding error: ${response.status}`);
      }

      const data = await response.json();
      
      const locations = data.map((item: any) => ({
        city: item.address?.city || item.address?.town || item.address?.village || item.name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        displayName: item.display_name,
        state: item.address?.state,
      }));

      res.json(locations);
    } catch (error: any) {
      console.error("Geocoding error:", error);
      res.status(500).json({ error: error.message || "Failed to geocode location" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
