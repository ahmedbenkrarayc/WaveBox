export interface TrackMetadata {
  id?: string;
  title: string;
  artist: string;
  category: string;
  description?: string;
  imageUrl: string;
  audioUrl: string; 
  createdAt?: string;
}