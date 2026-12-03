
import OpenAI from "openai";

import { AppError } from "../../../utils/AppError";
import { env } from "../../../config/env";

const getOpenAIClient = () => {
  if (!env.OPENAI_API_KEY) {
    throw new AppError("OpenAI API key is not configured", 500);
  }

  return new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });
};

const SUPPORTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Detect actual image format using file signatures.
const detectImageMimeType = (buffer: Buffer): string | null => {
  // JPEG signature
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG signature
  if (
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(
        Buffer.from([
          0x89, 0x50, 0x4e, 0x47,
          0x0d, 0x0a, 0x1a, 0x0a,
        ])
      )
  ) {
    return "image/png";
  }

  // WebP signature
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
};

export interface RecognizedFood {
  foodName: string;
  estimatedQuantity: number;
  unit: string;
  calories: number;
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
}

export interface FoodRecognitionResult {
  foods: RecognizedFood[];
  totalCalories: number;
  totalProteinGrams: number;
  totalCarbohydrateGrams: number;
  totalFatGrams: number;
  confidence: number;
  notes: string;
}

const validateRecognitionResult = (
  result: unknown
): result is FoodRecognitionResult => {
  if (!result || typeof result !== "object") {
    return false;
  }

  const data = result as Record<string, unknown>;

  if (
    !Array.isArray(data.foods) ||
    !Number.isFinite(data.totalCalories) ||
    !Number.isFinite(data.totalProteinGrams) ||
    !Number.isFinite(data.totalCarbohydrateGrams) ||
    !Number.isFinite(data.totalFatGrams) ||
    !Number.isFinite(data.confidence) ||
    (data.confidence as number) < 0 ||
    (data.confidence as number) > 1 ||
    typeof data.notes !== "string"
  ) {
    return false;
  }

  if (data.foods.length > 30) {
    return false;
  }

  for (const food of data.foods) {
    if (!food || typeof food !== "object") {
      return false;
    }

    const item = food as Record<string, unknown>;

    if (
      typeof item.foodName !== "string" ||
      !item.foodName.trim() ||
      item.foodName.length > 150 ||
      typeof item.unit !== "string" ||
      !item.unit.trim() ||
      item.unit.length > 30
    ) {
      return false;
    }

    const numericValues = [
      item.estimatedQuantity,
      item.calories,
      item.proteinGrams,
      item.carbohydrateGrams,
      item.fatGrams,
    ];

    if (
      numericValues.some(
        (value) =>
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
      ) ||
      (item.estimatedQuantity as number) <= 0
    ) {
      return false;
    }
  }

  return true;
};

export const recognizeFood = async (
  imageBuffer: Buffer,
  mimeType: string
): Promise<FoodRecognitionResult> => {
  if (!imageBuffer || imageBuffer.length === 0) {
    throw new AppError("Food image is required", 400);
  }

  if (!SUPPORTED_IMAGE_TYPES.includes(mimeType)) {
    throw new AppError("Unsupported image format", 400);
  }

  // Validate actual image content.
  const detectedMimeType = detectImageMimeType(imageBuffer);

  if (
    !detectedMimeType ||
    !SUPPORTED_IMAGE_TYPES.includes(detectedMimeType)
  ) {
    throw new AppError("Invalid or unsupported image content", 400);
  }

  if (detectedMimeType !== mimeType) {
    throw new AppError(
      "Image content does not match the uploaded file type",
      400
    );
  }

  try {
    const client = getOpenAIClient();

    const base64Image = imageBuffer.toString("base64");

    const response = await client.chat.completions.create({
      model: env.OPENAI_VISION_MODEL,

      response_format: {
        type: "json_object",
      },

      messages: [
        {
          role: "system",
          content: `
You are a food recognition and nutrition estimation assistant.

Analyze the uploaded food image and estimate its nutritional values.

Return ONLY valid JSON using this exact structure:

{
  "foods": [
    {
      "foodName": "Food name",
      "estimatedQuantity": 1,
      "unit": "serving",
      "calories": 250,
      "proteinGrams": 10,
      "carbohydrateGrams": 30,
      "fatGrams": 8
    }
  ],
  "totalCalories": 250,
  "totalProteinGrams": 10,
  "totalCarbohydrateGrams": 30,
  "totalFatGrams": 8,
  "confidence": 0.85,
  "notes": "Brief explanation of the estimation"
}

Rules:
- Identify all clearly visible food items.
- Estimate portion sizes using visual evidence.
- Use realistic nutritional estimates.
- All numeric nutrition values must be non-negative.
- Estimated quantity must be greater than zero.
- Confidence must be between 0 and 1.
- Totals must equal the sum of individual food items.
- Do not invent ingredients that cannot reasonably be identified.
- If the image does not contain identifiable food, return an empty foods array and zero totals.
- Clearly mention uncertainty in notes when portion sizes or ingredients are unclear.
- These are estimates, not laboratory measurements.
          `,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Identify the food in this image and estimate its nutrition.",
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
                detail: "high",
              },
            },
          ],
        },
      ],
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new AppError(
        "AI could not analyze this food image",
        502
      );
    }

    let result: unknown;

    try {
      result = JSON.parse(content);
    } catch {
      throw new AppError(
        "AI returned invalid JSON nutrition data",
        502
      );
    }

    if (!validateRecognitionResult(result)) {
      throw new AppError(
        "AI returned invalid nutrition data",
        502
      );
    }

    return result;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("Food recognition error:", error);

    throw new AppError(
      "Failed to analyze food image",
      502
    );
  }
};


