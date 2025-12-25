
import { GoogleGenAI, Type } from "@google/genai";
import { StatementData } from "../types";

const API_KEY = process.env.API_KEY || '';

export const extractTransactions = async (
  base64Data: string,
  mimeType: string
): Promise<StatementData> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `
    You are an expert financial analyst. Analyze this bank statement and extract ALL transactions.
    
    RULES:
    1. Extract every transaction visible.
    2. Date format MUST be YYYY-MM-DD.
    3. Amount: Deposits must be POSITIVE numbers. Expenses/Withdrawals must be NEGATIVE numbers.
    4. Category: Auto-detect the best category (e.g., Groceries, Dining, Transport, Salary, Bills, Entertainment, Health, Shopping, Transfer, etc.).
    5. Note: Add a very brief context if helpful, otherwise leave empty.
    6. Ensure the currency is identified.
    7. Identify the account holder and statement period if visible.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64Data
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transactions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING, description: "Transaction date in YYYY-MM-DD format" },
                description: { type: Type.STRING, description: "Raw description from statement" },
                amount: { type: Type.NUMBER, description: "Transaction amount (positive for credit, negative for debit)" },
                category: { type: Type.STRING, description: "Auto-detected category" },
                note: { type: Type.STRING, description: "Additional notes or merchant name" }
              },
              required: ["date", "description", "amount", "category", "note"]
            }
          },
          summary: {
            type: Type.OBJECT,
            properties: {
              totalDeposits: { type: Type.NUMBER },
              totalExpenses: { type: Type.NUMBER },
              currency: { type: Type.STRING },
              accountHolder: { type: Type.STRING },
              period: { type: Type.STRING }
            },
            required: ["totalDeposits", "totalExpenses", "currency"]
          }
        },
        required: ["transactions", "summary"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as StatementData;
};
