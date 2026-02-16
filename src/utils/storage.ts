import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note } from '../types';

const NOTES_KEY = '@handwritten_notes';

export const getNotes = async (): Promise<Note[]> => {
  try {
    const json = await AsyncStorage.getItem(NOTES_KEY);
    return json ? JSON.parse(json) : [];
  } catch (error) {
    console.error('Error loading notes:', error);
    return [];
  }
};

export const saveNote = async (note: Note): Promise<void> => {
  try {
    const notes = await getNotes();
    const existingIndex = notes.findIndex(n => n.id === note.id);
    
    if (existingIndex >= 0) {
      notes[existingIndex] = { ...note, updatedAt: Date.now() };
    } else {
      notes.unshift(note);
    }
    
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error saving note:', error);
    throw error;
  }
};

export const deleteNote = async (id: string): Promise<void> => {
  try {
    const notes = await getNotes();
    const filtered = notes.filter(n => n.id !== id);
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting note:', error);
    throw error;
  }
};

export const clearAllNotes = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(NOTES_KEY);
  } catch (error) {
    console.error('Error clearing notes:', error);
    throw error;
  }
};

export const seedData = async (): Promise<void> => {
  const existing = await getNotes();
  if (existing.length > 0) return;

  const demoNotes: Note[] = [
    {
      id: '1',
      title: 'History Lecture - WWII Overview',
      content: 'Key points from today\'s lecture:\n- Treaty of Versailles economic impact\n- Rise of nationalism in Germany\n- Appeasement policy failures\n- Timeline: 1939 invasion of Poland\n\nReading assignment: Chapter 12',
      markdownContent: '# History Lecture - WWII Overview\n\nKey points from today\'s lecture:\n- Treaty of Versailles economic impact\n- Rise of nationalism in Germany\n- **Appeasement policy failures**\n- Timeline: 1939 invasion of Poland\n\n> Reading assignment: Chapter 12',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 86400000 * 2,
    },
    {
      id: '2',
      title: 'Client Meeting - Design Review',
      content: 'Attendees: Sarah, Mike, Jessica\n\nAction items:\n1. Review Q3 budget by Friday\n2. Schedule client meeting for next Tuesday\n3. Update documentation\n\nNext meeting: Thursday 2pm',
      markdownContent: '# Client Meeting - Design Review\n\n**Attendees:** Sarah, Mike, Jessica\n\n## Action Items\n1. Review Q3 budget by Friday\n2. Schedule client meeting for next Tuesday\n3. Update documentation\n\n> Next meeting: Thursday 2pm',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 3,
      updatedAt: Date.now() - 86400000 * 3,
    },
    {
      id: '3',
      title: 'Field Research - Botanical Survey',
      content: 'Site: Redwood National Park\nDate: October 15\n\nObservations:\n- Sequoia sempervirens (Coast Redwood)\n- Rhododendron macrophyllum\n- Fern density increased 40% from last year\n\nSoil pH: 6.2\nMoisture: High',
      markdownContent: '# Field Research - Botanical Survey\n\n**Site:** Redwood National Park\n**Date:** October 15\n\n## Observations\n- *Sequoia sempervirens* (Coast Redwood)\n- *Rhododendron macrophyllum*\n- Fern density increased **40%** from last year\n\n| Metric | Value |\n|--------|-------|\n| Soil pH | 6.2 |\n| Moisture | High |',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 5,
      updatedAt: Date.now() - 86400000 * 5,
    },
    {
      id: '4',
      title: 'Math Notes - Calculus II',
      content: 'Integration by parts:\n∫u dv = uv - ∫v du\n\nExamples:\n1. ∫x cos(x) dx\n2. ∫ln(x) dx\n\nHomework: Problems 1-20 odd',
      markdownContent: '# Math Notes - Calculus II\n\n## Integration by parts\n```\n∫u dv = uv - ∫v du\n```\n\n### Examples:\n1. ∫x cos(x) dx\n2. ∫ln(x) dx\n\n**Homework:** Problems 1-20 odd',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 6,
      updatedAt: Date.now() - 86400000 * 6,
    },
    {
      id: '5',
      title: 'Interview Notes - Mayor Thompson',
      content: 'Key quotes:\n"Infrastructure investment is priority #1"\n"Climate action plan launching Q1 2024"\n\nFollow up:\n- Get budget breakdown\n- Verify timeline with city planner\n- Background check on previous projects',
      markdownContent: '# Interview Notes - Mayor Thompson\n\n## Key quotes\n> "Infrastructure investment is priority #1"\n> "Climate action plan launching Q1 2024"\n\n## Follow up\n- [ ] Get budget breakdown\n- [ ] Verify timeline with city planner\n- [ ] Background check on previous projects',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 7,
      updatedAt: Date.now() - 86400000 * 7,
    },
    {
      id: '6',
      title: 'Book Notes - Deep Work by Cal Newport',
      content: 'Deep Work: Professional activities performed in a state of distraction-free concentration\n\nRules:\n1. Work deeply\n2. Embrace boredom\n3. Quit social media\n4. Drain the shallows\n\nQuote: "Clarity about what matters provides clarity about what does not"',
      markdownContent: '# Book Notes - Deep Work\n\n**Deep Work:** Professional activities performed in a state of distraction-free concentration\n\n## Rules\n1. Work deeply\n2. Embrace boredom\n3. Quit social media\n4. Drain the shallows\n\n> "Clarity about what matters provides clarity about what does not"',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 8,
      updatedAt: Date.now() - 86400000 * 8,
    },
    {
      id: '7',
      title: 'Project Ideas - App Development',
      content: '1. Habit tracker with AI coaching\n2. Local food sharing platform\n3. AR furniture placement\n4. Voice journal with sentiment analysis\n\nTech stack:\n- React Native\n- TensorFlow Lite\n- Supabase',
      markdownContent: '# Project Ideas - App Development\n\n1. Habit tracker with AI coaching\n2. Local food sharing platform\n3. AR furniture placement\n4. Voice journal with sentiment analysis\n\n## Tech stack\n- React Native\n- TensorFlow Lite\n- Supabase',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 9,
      updatedAt: Date.now() - 86400000 * 9,
    },
    {
      id: '8',
      title: 'Journal Entry - Trip to Kyoto',
      content: 'Day 3: Fushimi Inari Shrine\n\nWoke up at 6am to beat crowds. Thousands of vermillion torii gates winding up the mountain.\n\nLunch: Ramen at Ichiran\nAfternoon: Tea ceremony in Gion\n\nFeeling: Grateful, peaceful',
      markdownContent: '# Journal Entry - Trip to Kyoto\n\n## Day 3: Fushimi Inari Shrine\n\nWoke up at 6am to beat crowds. Thousands of vermillion torii gates winding up the mountain.\n\n### Schedule\n- **Lunch:** Ramen at Ichiran\n- **Afternoon:** Tea ceremony in Gion\n\n**Feeling:** Grateful, peaceful',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 10,
      updatedAt: Date.now() - 86400000 * 10,
    },
    {
      id: '9',
      title: 'Recipe - Homemade Pasta',
      content: 'Ingredients:\n- 300g 00 flour\n- 3 eggs\n- Pinch of salt\n\nMethod:\n1. Make well in flour\n2. Add eggs\n3. Mix gradually\n4. Knead 10 mins\n5. Rest 30 mins\n\nServe with brown butter sage',
      markdownContent: '# Recipe - Homemade Pasta\n\n## Ingredients\n- 300g 00 flour\n- 3 eggs\n- Pinch of salt\n\n## Method\n1. Make well in flour\n2. Add eggs\n3. Mix gradually\n4. Knead 10 mins\n5. Rest 30 mins\n\nServe with brown butter sage',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 12,
      updatedAt: Date.now() - 86400000 * 12,
    },
    {
      id: '10',
      title: 'Meeting Minutes - Sprint Planning',
      content: 'Sprint 24 Goals:\n- Complete auth refactor\n- Fix navigation bugs\n- Update onboarding flow\n\nBlockers:\n- API rate limiting issues\n- Design system updates pending\n\nVelocity: 34 points',
      markdownContent: '# Meeting Minutes - Sprint Planning\n\n## Sprint 24 Goals\n- Complete auth refactor\n- Fix navigation bugs\n- Update onboarding flow\n\n## Blockers\n- API rate limiting issues\n- Design system updates pending\n\n**Velocity:** 34 points',
      imageUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      createdAt: Date.now() - 86400000 * 14,
      updatedAt: Date.now() - 86400000 * 14,
    },
  ];

  await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(demoNotes));
};