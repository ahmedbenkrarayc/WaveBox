export interface StoredFile {
  id?: number;
  name: string;
  file: Blob;
  type: 'image' | 'audio';
}