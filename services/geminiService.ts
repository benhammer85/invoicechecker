
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { InvoiceData } from "../types";

export const processInvoice = async (base64Data: string, mimeType: string): Promise<InvoiceData> => {
  const apiKey = process.env.API_KEY;
  
  // Strict check for valid key to prevent SDK initialization errors in the browser
  if (!apiKey || apiKey === "" || apiKey === "undefined" || apiKey === "null" || apiKey.length < 10) {
    throw new Error("KEY_NOT_FOUND");
  }

  try {
    // Re-initialize with the current environment key
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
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

    // Access .text property directly as per latest SDK guidelines
    const text = response.text;
    if (!text) {
      throw new Error("The model returned an empty response.");
    }

    try {
      return JSON.parse(text) as InvoiceData;
    } catch (parseError) {
      console.error("Failed to parse AI response:", text);
      throw new Error("The AI returned data in an invalid format.");
    }
  } catch (error: any) {
    const errorMsg = error.message || "";
    // Check for common API key related errors
    if (
      errorMsg.includes("API key not found") || 
      errorMsg.includes("API Key must be set") ||
      errorMsg.includes("Requested entity was not found") ||
      errorMsg.includes("403") ||
      errorMsg.includes("401")
    ) {
      throw new Error("KEY_NOT_FOUND");
    }
    throw error;
  }
};
