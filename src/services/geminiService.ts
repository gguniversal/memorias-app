import { GoogleGenAI, Modality } from "@google/genai";
import type { PhotoData } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMemoryImage = async (
  oldPhoto: PhotoData,
  recentPhoto: PhotoData,
  name: string
): Promise<string> => {

  let prompt = `Tu tarea es ser un artista digital experto en crear retratos emotivos. A partir de dos fotografías (Foto 1: una persona de niño/a; Foto 2: la misma persona de adulto/a), debes componer una única imagen fotorrealista y conmovedora.

**Concepto Central:** La imagen final debe mostrar al adulto de la Foto 2 abrazando de forma tierna y protectora a su 'yo' infantil de la Foto 1, como si se encontraran en un recuerdo tangible.

**Instrucciones Detalladas:**

1.  **Interacción Natural:** La pose debe ser fluida y creíble. El abrazo debe transmitir emoción: consuelo, nostalgia, alegría. Presta atención a los detalles como la posición de las manos, el contacto visual (o la falta de él, si es más emotivo), y el lenguaje corporal. El resultado debe sentirse como una fotografía real de un momento imposible.

2.  **Integración Perfecta (¡MUY IMPORTANTE!):** No superpongas las imágenes. En su lugar, reinterpreta y recrea a ambos sujetos dentro de una escena completamente nueva y coherente. La iluminación, las sombras, la textura de la piel y el estilo general deben ser uniformes para ambos. El resultado NO debe parecer un simple fotomontaje o collage.

3.  **Fondo Evocador:** Reemplaza los fondos originales por completo. Crea un fondo suave, desenfocado y de ensueño con tonos cálidos y neutros (beiges, cremas, marrones claros). Piensa en la atmósfera de un estudio fotográfico profesional con luz suave o un parque apacible al atardecer. El fondo debe complementar la escena sin distraer.

4.  **Iluminación Artística:** Aplica una iluminación cálida y difusa que envuelva a ambos personajes, unificándolos en la escena y realzando la atmósfera nostálgica y afectuosa.`;

  if (name && name.trim() !== '') {
    prompt += `

5.  **Texto Opcional:** En la esquina inferior derecha, de forma discreta, añade el nombre '${name.trim()}' con una tipografía cursiva elegante y de color blanco o un tono claro que combine con la imagen.`;
  } else {
    prompt += `

5. **Sin Texto:** La imagen debe estar completamente libre de cualquier texto, nombre o marca de agua.`;
  }

  const oldPhotoPart = {
    inlineData: {
      data: oldPhoto.data,
      mimeType: oldPhoto.mimeType,
    },
  };

  const recentPhotoPart = {
    inlineData: {
      data: recentPhoto.data,
      mimeType: recentPhoto.mimeType,
    },
  };
  
  const textPart = {
      text: prompt,
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [oldPhotoPart, recentPhotoPart, textPart],
    },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }

  throw new Error("No image data found in the API response.");
};