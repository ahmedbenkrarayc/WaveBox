import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap, switchMap, map, forkJoin } from 'rxjs';
import { TrackMetadata } from '../../models/track.model';
import { HttpClient } from '@angular/common/http';
import { FileService } from '../fileservice/file-service';

@Injectable({
  providedIn: 'root',
})
export class TrackService {
  private apiUrl = 'http://localhost:3000/tracks';
  private readonly tracksSubject = new BehaviorSubject<TrackMetadata[]>([]);
  readonly tracks$ = this.tracksSubject.asObservable();

  private readonly http = inject(HttpClient);
  private readonly fileService = inject(FileService);

  loadAll(): Observable<TrackMetadata[]> {
    return this.http.get<TrackMetadata[]>(this.apiUrl).pipe(
      switchMap(tracks => {
        const trackObservables = tracks.map(track =>
          this.fileService.getFile(Number(track.imageUrl)).pipe(
            map(blob => {
              if (blob) track.imageUrl = URL.createObjectURL(blob);
              return track;
            })
          )
        );
        return forkJoin(trackObservables);
      }),
      tap(tracksWithImages => this.tracksSubject.next(tracksWithImages))
    );
  }

  get tracksSnapshot(): TrackMetadata[] {
    return this.tracksSubject.value;
  }

  getOne(id: number): Observable<TrackMetadata> {
    return this.http.get<TrackMetadata>(`${this.apiUrl}/${id}`).pipe(
      switchMap(track =>
        this.fileService.getFile(Number(track.imageUrl)).pipe(
          map(blob => {
            if (blob) track.imageUrl = URL.createObjectURL(blob);
            return track;
          })
        )
      )
    );
  }

  create(track: TrackMetadata): Observable<TrackMetadata> {
    return this.http.post<TrackMetadata>(this.apiUrl, track).pipe(
      switchMap(created =>
        this.fileService.getFile(Number(created.imageUrl)).pipe(
          map(blob => {
            if (blob) created.imageUrl = URL.createObjectURL(blob);
            return created;
          })
        )
      ),
      tap(createdWithImage => {
        this.tracksSubject.next([...this.tracksSubject.value, createdWithImage]);
      })
    );
  }

  update(id: string, track: TrackMetadata): Observable<TrackMetadata> {
    return this.http.put<TrackMetadata>(`${this.apiUrl}/${id}`, track).pipe(
      switchMap(updated =>
        this.fileService.getFile(Number(updated.imageUrl)).pipe(
          map(blob => {
            if (blob) updated.imageUrl = URL.createObjectURL(blob);
            return updated;
          })
        )
      ),
      tap(updatedWithImage => {
        this.tracksSubject.next(
          this.tracksSubject.value.map(t =>
            t.id === id ? updatedWithImage : t
          )
        );
      })
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.tracksSubject.next(
          this.tracksSubject.value.filter(t => t.id !== id)
        );
      })
    );
  }
}
