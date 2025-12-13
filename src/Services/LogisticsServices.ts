import { GoogleGenAI, Type } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { InventoryItem, Shipment } from "../types";

// Initialize Gemini Client
const apiKey = import.meta.env.VITE_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export const generateLogisticsInsights = async (
  query: string,
  inventory: InventoryItem[],
  shipments: Shipment[]
): Promise<string> => {
  if (!apiKey) {
    return "Error: API Key is missing. Please check your environment configuration.";
  }

  // Contextualize the data for the model
  const dataContext = `
    Current Date: ${new Date().toLocaleDateString()}
    
    Inventory Data:
    ${JSON.stringify(
      inventory.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        location: i.location,
      })),
      null,
      2
    )}
    
    Active Shipments Data:
    ${JSON.stringify(
      shipments.map((s) => ({
        trackingId: s.trackingId,
        status: s.status,
        origin: s.origin,
        destination: s.destination,
        eta: s.estimatedDelivery,
      })),
      null,
      2
    )}
  `;

  const systemInstruction = `
    You are an expert Supply Chain & Logistics AI Advisor named "LogiBot".
    Your role is to analyze the provided inventory and shipment data to answer user queries.
    
    Guidelines:
    - Be concise, professional, and data-driven.
    - If stock is low (below 50 units for cheap items, below 10 for expensive items), warn the user.
    - If shipments are delayed, suggest checking weather or carrier status (hypothetically).
    - Format lists clearly using bullet points.
    - Do not invent data not present in the context, but you can infer standard logistics practices.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Context Data:\n${dataContext}\n\nUser Query: ${query}`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3, // Lower temperature for more analytical responses
      },
    });

    return response.text || "I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while processing your request. Please try again.";
  }
};

export const analyzeRiskWithSearch = async (
  origin: string,
  destination: string
): Promise<string> => {
  if (!apiKey) {
    return "API Key missing.";
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze potential logistics risks (weather, strikes, political) for shipping from ${origin} to ${destination} right now. Provide a brief summary.`,
      config: {
        tools: [{ googleSearch: {} }], // Using Search Grounding for real-time risk assessment
      },
    });

    return response.text || "No risk analysis available.";
  } catch (error) {
    console.error("Search Grounding Error:", error);
    return "Could not perform risk analysis.";
  }
};

export const suggestRestockPlan = async (
  inventory: InventoryItem[]
): Promise<any> => {
  if (!apiKey) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a restocking plan JSON for the following inventory items. Return an array of objects with 'sku', 'suggestedOrder', and 'reason'.
       Inventory: ${JSON.stringify(
         inventory.map((i) => ({
           sku: i.sku,
           name: i.name,
           quantity: i.quantity,
         }))
       )}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sku: { type: Type.STRING },
              suggestedOrder: { type: Type.NUMBER },
              reason: { type: Type.STRING },
            },
          },
        },
      },
    });

    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("JSON Generation Error", e);
    return [];
  }
};
