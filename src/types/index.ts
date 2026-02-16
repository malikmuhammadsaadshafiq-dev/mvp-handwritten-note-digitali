export interface Note {
  id: string;
  title: string;
  content: string;
  markdownContent: string;
  imageUri: string;
  createdAt: number;
  updatedAt: number;
}

export interface ProcessedImage {
  uri: string;
  base64: string;
  width: number;
  height: number;
}