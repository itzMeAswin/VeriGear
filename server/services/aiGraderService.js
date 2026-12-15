const { GoogleGenAI } = require('@google/genai');

async function gradeDeviceCondition(files, declaredDetails) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is missing in server/.env');
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const imageParts = files.map((file) => ({
    inlineData: {
      data: file.buffer.toString('base64'),
      mimeType: file.mimetype,
    },
  }));

  const prompt = `
    You are an expert hardware inspector for VeriGear, a verified peer-to-peer electronics marketplace.
    Inspect these uploaded photos for a listing titled "${declaredDetails.title}" in category "${declaredDetails.category}".
    
    Analyze:
    1. Whether the photos show a real electronic device matching the declared item.
    2. Visible cosmetic condition: screen scratches, body dents, port wear, lens clarity.
    3. Whether a serial number, IMEI, or device info screen is visible.
    4. Assign an honest condition grade:
       - "Mint": Flawless, looks brand new.
       - "Grade A": Very light micro-scratches, zero dents or defects.
       - "Grade B": Noticeable wear, minor scuffs/dents, intact screen.
       - "Fair": Heavy wear, deep scratches, or minor cosmetic damage.
  `;

  const config = {
    responseMimeType: 'application/json',
    responseSchema: {
      type: 'OBJECT',
      properties: {
        isAuthenticPhotoSet: { type: 'BOOLEAN' },
        detectedModel: { type: 'STRING' },
        aiGrade: { type: 'STRING', enum: ['Mint', 'Grade A', 'Grade B', 'Fair'] },
        confidenceScore: { type: 'NUMBER' },
        serialVisibleInPhoto: { type: 'BOOLEAN' },
        detectedFlaws: { type: 'ARRAY', items: { type: 'STRING' } },
        inspectorSummary: { type: 'STRING' },
      },
      required: [
        'isAuthenticPhotoSet',
        'detectedModel',
        'aiGrade',
        'confidenceScore',
        'serialVisibleInPhoto',
        'detectedFlaws',
        'inspectorSummary',
      ],
    },
  };

  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
  let lastError;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [prompt, ...imageParts],
        config,
      });

      const parsed = JSON.parse(response.text);
      const rawScore = Number(parsed.confidenceScore ?? 95);
      parsed.confidenceScore = rawScore <= 1 ? Math.round(rawScore * 100) : Math.round(rawScore);
      return parsed;
    } catch (err) {
      lastError = err;
      console.warn(`Model ${model} failed:`, err.message);
    }
  }

  throw lastError;
}

module.exports = { gradeDeviceCondition };