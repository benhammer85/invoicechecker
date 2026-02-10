
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { InvoiceData } from "../types";

export const processInvoice = async (base64Data: string, mimeType: string): Promise<InvoiceData> => {
  // Always create a fresh instance using the current environment key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          {
            text: "Please extract the invoice details and suggest a billing code according to the system instructions.",
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            invoiceNumber: { type: Type.STRING },
            companyName: { type: Type.STRING },
            invoiceDate: { type: Type.STRING },
            invoiceAmount: { type: Type.NUMBER },
            currency: { type: Type.STRING },
            productServiceDescription: { type: Type.STRING },
            suggestedBillingCode: { type: Type.STRING },
            billingCodeReasoning: { type: Type.STRING },
          },
          required: [
            "invoiceNumber", 
            "companyName", 
            "invoiceDate", 
            "invoiceAmount", 
            "currency", 
            "productServiceDescription", 
            "suggestedBillingCode", 
            "billingCodeReasoning"
          ]
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI model.");
    }

    return JSON.parse(text) as InvoiceData;
  } catch (error: any) {
    // Check if error is related to project/key not found
    const errorMsg = error.message || "";
    if (errorMsg.includes("Requested entity was not found") || errorMsg.includes("API key not found")) {
      throw new Error("KEY_NOT_FOUND");
    }
    throw error;
  }
};
