import { ProcessedImage } from '../types';

interface RecognitionResult {
  text: string;
  markdown: string;
  confidence: number;
}

const mockRecognitions: RecognitionResult[] = [
  {
    text: 'Meeting Notes - Project Alpha\n\nAttendees: Sarah, Mike, Jessica\n\nAction items:\n1. Review Q3 budget by Friday\n2. Schedule client meeting\n3. Update documentation\n\nNext meeting: Thursday 2pm',
    markdown: '# Meeting Notes - Project Alpha\n\n**Attendees:** Sarah, Mike, Jessica\n\n## Action Items\n1. Review Q3 budget by Friday\n2. Schedule client meeting\n3. Update documentation\n\n> Next meeting: Thursday 2pm',
    confidence: 0.96,
  },
  {
    text: 'Research Notes - Climate Patterns\n\nObserved temperature variations:\n- Coastal regions: +2.3°C\n- Inland areas: +1.8°C\n- Precipitation decreased 15%\n\nHypothesis: El Niño effect stronger this year',
    markdown: '# Research Notes - Climate Patterns\n\nObserved temperature variations:\n- Coastal regions: `+2.3°C`\n- Inland areas: `+1.8°C`\n- Precipitation decreased **15%**\n\n## Hypothesis\nEl Niño effect stronger this year',
    confidence: 0.94,
  },
  {
    text: 'Lecture Notes - Philosophy 101\n\nDescartes: Cogito ergo sum\n- Doubt everything\n- Self-awareness proves existence\n- Mind-body dualism\n\nKant critique: Synthetic a priori knowledge',
    markdown: '# Lecture Notes - Philosophy 101\n\n## Descartes\n*Cogito ergo sum*\n- Doubt everything\n- Self-awareness proves existence\n- Mind-body dualism\n\n## Kant critique\nSynthetic a priori knowledge',
    confidence: 0.97,
  },
  {
    text: 'Shopping List:\n- Milk (2L)\n- Eggs (dozen)\n- Sourdough bread\n- Avocados (3)\n- Coffee beans\n- Olive oil',
    markdown: '# Shopping List\n\n- [ ] Milk (2L)\n- [ ] Eggs (dozen)\n- [ ] Sourdough bread\n- [ ] Avocados (3)\n- [ ] Coffee beans\n- [ ] Olive oil',
    confidence: 0.98,
  },
];

export const processHandwriting = async (
  image: ProcessedImage
): Promise<RecognitionResult> {
  // Simulate processing delay for on-device AI
  await new Promise(resolve => setTimeout(resolve, 2500));
  
  // Simulate occasional processing variations based on image characteristics
  const seed = image.base64.length % mockRecognitions.length;
  const result = mockRecognitions[seed];
  
  // Add slight randomization to confidence to simulate real AI variance
  const variance = (Math.random() - 0.5) * 0.04;
  
  return {
    ...result,
    confidence: Math.min(0.99, Math.max(0.90, result.confidence + variance)),
  };
};

export const analyzeTextStructure = (text: string): string => {
  // Auto-detect headers (lines ending with colon or all caps)
  let markdown = text;
  
  // Convert lines ending with colon to headers if short
  markdown = markdown.replace(/^(\w[\w\s]{2,30}):$/gm, '## $1');
  
  // Convert bullet points
  markdown = markdown.replace(/^[•·]\s*/gm, '- ');
  
  // Convert numbered lists
  markdown = markdown.replace(/^\d+[.)]\s+/gm, (match) => match.replace('.', '. '));
  
  // Bold text in quotes
  markdown = markdown.replace(/"([^"]+)"/g, '**$1**');
  
  return markdown;
};