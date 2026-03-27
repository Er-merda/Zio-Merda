import { createWorker } from "tesseract.js";
import { OCR_KEYWORDS_PATTERN } from "./fiscal-rules.js";

export interface OcrExtraction {
  rawText: string;
  confidence: number;
  extractedAmount: number | null;
  extractedDate: string | null;
  extractedDescription: string | null;
  extractedCodiceFiscale: string | null;
  keywords: string[];
}

export async function runOcrOnBase64(fileData: string, fileType: string): Promise<OcrExtraction> {
  let imageData: string | Buffer;
  
  if (fileType === "pdf") {
    return {
      rawText: "Documento PDF caricato. OCR disponibile solo per immagini. Inserire i dati manualmente.",
      confidence: 0,
      extractedAmount: null,
      extractedDate: null,
      extractedDescription: null,
      extractedCodiceFiscale: null,
      keywords: [],
    };
  }
  
  const base64Data = fileData.replace(/^data:[^;]+;base64,/, "");
  imageData = Buffer.from(base64Data, "base64");
  
  const worker = await createWorker("ita+eng");
  
  try {
    const { data } = await worker.recognize(imageData);
    const rawText = data.text || "";
    const confidence = data.confidence || 0;
    
    const extractedAmount = extractAmount(rawText);
    const extractedDate = extractDate(rawText);
    const extractedCodiceFiscale = extractCodiceFiscale(rawText);
    const extractedDescription = extractDescription(rawText);
    const keywords = extractKeywords(rawText);
    
    return {
      rawText,
      confidence,
      extractedAmount,
      extractedDate,
      extractedDescription,
      extractedCodiceFiscale,
      keywords,
    };
  } finally {
    await worker.terminate();
  }
}

function extractAmount(text: string): number | null {
  const patterns = [
    /(?:totale|importo|tot\.?|€)\s*:?\s*(\d{1,6}[.,]\d{2})/gi,
    /(\d{1,6}[.,]\d{2})\s*€/gi,
    /€\s*(\d{1,6}[.,]\d{2})/gi,
    /EUR\s*(\d{1,6}[.,]\d{2})/gi,
  ];
  
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) {
      const numStr = match[1].replace(",", ".");
      const num = parseFloat(numStr);
      if (!isNaN(num) && num > 0) return num;
    }
  }
  return null;
}

function extractDate(text: string): string | null {
  const patterns = [
    /(\d{2})[\/\-\.](\d{2})[\/\-\.](\d{4})/g,
    /(\d{4})[\/\-\.](\d{2})[\/\-\.](\d{2})/g,
  ];
  
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) {
      return match[0];
    }
  }
  return null;
}

function extractCodiceFiscale(text: string): string | null {
  const pattern = /[A-Z]{6}[0-9]{2}[A-Z][0-9]{2}[A-Z][0-9]{3}[A-Z]/g;
  const match = pattern.exec(text.toUpperCase());
  return match ? match[0] : null;
}

function extractDescription(text: string): string | null {
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 3);
  for (const line of lines) {
    if (line.length > 5 && !line.match(/^\d/) && !line.match(/^€/)) {
      return line.substring(0, 100);
    }
  }
  return lines[0]?.substring(0, 100) || null;
}

function extractKeywords(text: string): string[] {
  const lowerText = text.toLowerCase();
  const found = new Set<string>();
  const pattern = new RegExp(OCR_KEYWORDS_PATTERN.source, "gi");
  let match;
  while ((match = pattern.exec(lowerText)) !== null) {
    found.add(match[0].toLowerCase());
  }
  return Array.from(found);
}
