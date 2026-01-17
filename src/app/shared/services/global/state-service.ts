import { Injectable, signal } from '@angular/core';
import { TrackMetadata } from '../../models/track.model';

@Injectable({
  providedIn: 'root',
})
export class StateService {
  focusedNav = signal<string>('list');
  currentTrack = signal<TrackMetadata | null>(null);
  editingTrack = signal<TrackMetadata | null>(null);
  isEditMode = signal<boolean>(false);
}
