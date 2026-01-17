import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import { StoredFile } from '../../models/file.model';
import { from, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FileService extends Dexie {
  files: Dexie.Table<StoredFile, number>;

  constructor() {
    super('TrackFilesDB');

    this.version(1).stores({
      files: '++id,name,type'
    });

    this.files = this.table('files');
  }

  saveFile(file: File, type: 'image' | 'audio'): Observable<number> {
    return from(this.files.add({ name: file.name, file, type }));
  }

  getFile(id: number): Observable<Blob | undefined> {
    return from(this.files.get(id).then(record => record?.file));
  }

  deleteFile(id: number): Observable<void> {
    return from(this.files.delete(id));
  } 
}
