const { GoogleGenAI, Type } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function gradeDeviceCondition(files, declaredDetails) {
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

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: [prompt, ...imageParts],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isAuthenticPhotoSet: { type: Type.BOOLEAN },
          detectedModel: { type: Type.STRING },
          aiGrade: { type: Type.STRING, enum: ['Mint', 'Grade A', 'Grade B', 'Fair'] },
          confidenceScore: { type: Number },
          serialVisibleInPhoto: { type: Type.BOOLEAN },
          detectedFlaws: { type: Type.ARRAY, items: { type: Type.STRING } },
          inspectorSummary: { type: Type.STRING },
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
    },
  });

  return JSON.parse(response.text);
}

module.exports = { gradeDeviceCondition };