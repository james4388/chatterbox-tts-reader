export function cleanText(rawText: string): string {
  // Normalize whitespace but preserve paragraph structure
  // Replace 3+ newlines with exactly 2
  let cleaned = rawText.replace(/\n{3,}/g, '\n\n');
  // Replace horizontal whitespace (spaces, tabs) with single space
  cleaned = cleaned.replace(/[ \t]+/g, ' ');
  return cleaned.trim();
}

function splitIntoSentences(text: string): string[] {
  // Match standard English sentence endings.
  // Positive lookbehind for .!? followed by whitespace.
  return text.split(/(?<=[.!?])\s+/).filter(Boolean);
}

function splitIntoSubSentences(text: string, maxLength: number): string[] {
  // If even a sentence is too long, try splitting by comma, colon, semicolon
  const chunks = text.split(/(?<=[,;:\])])\s+/).filter(Boolean);
  const result: string[] = [];
  
  for (const chunk of chunks) {
    if (chunk.length > maxLength) {
      // Hard split
      let remaining = chunk;
      while (remaining.length > 0) {
        result.push(remaining.substring(0, maxLength));
        remaining = remaining.substring(maxLength);
      }
    } else {
      result.push(chunk);
    }
  }
  return result;
}

export function parseTextIntoChunks(rawText: string, maxLength: number): string[] {
  const cleanedText = cleanText(rawText);
  if (!cleanedText) return [];

  const finalChunks: string[] = [];
  
  // 1. Split by any block break (1 or more newlines)
  const paragraphs = cleanedText.split(/\n+/).filter(Boolean);
  
  for (const p of paragraphs) {
    const trimmedP = p.trim();
    if (trimmedP.length <= maxLength) {
      finalChunks.push(trimmedP);
      continue;
    }
    
    // 2. Paragraph is too long, split by sentences
    const sentences = splitIntoSentences(trimmedP);
    
    // We try to group sentences together if they fit in maxLength to provide better context
    let currentChunk = '';
    
    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim();
      
      // If a single sentence is incredibly long
      if (trimmedSentence.length > maxLength) {
        // Push whatever we had accumulated so far
        if (currentChunk) {
          finalChunks.push(currentChunk.trim());
          currentChunk = '';
        }
        
        // Split this massive sentence
        const subChunks = splitIntoSubSentences(trimmedSentence, maxLength);
        
        // Group the split substrings up to maxLength so we don't get tiny 1-word audio chunks
        for (const sub of subChunks) {
           const subTrimmed = sub.trim();
           if (currentChunk.length + subTrimmed.length + 1 > maxLength) {
              if (currentChunk) finalChunks.push(currentChunk.trim());
              currentChunk = subTrimmed;
           } else {
              currentChunk += (currentChunk ? ' ' : '') + subTrimmed;
           }
        }
        continue;
      }
      
      // Regular sentence, see if we can append it
      if ((currentChunk.length + trimmedSentence.length + 1) <= maxLength) {
         currentChunk += (currentChunk ? ' ' : '') + trimmedSentence;
      } else {
         // Current chunk is full, push and start new
         if (currentChunk) finalChunks.push(currentChunk.trim());
         currentChunk = trimmedSentence;
      }
    }
    
    if (currentChunk) {
      finalChunks.push(currentChunk.trim());
    }
  }
  
  return finalChunks;
}
