import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { TrackService } from '../../../shared/services/trackservice/track-service';
import { StateService } from '../../../shared/services/global/state-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { TrackMetadata } from '../../../shared/models/track.model';

@Component({
  selector: 'track-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './track-list.html',
  styleUrl: './track-list.css',
})
export class TrackList implements OnInit {
  private readonly trackService = inject(TrackService);
  private readonly stateService = inject(StateService);

  search = signal('');
  isLoading = signal(true);
  isDeleting = signal(false);

  private readonly tracks = toSignal(
    this.trackService.tracks$,
    { initialValue: [] }
  );

  filteredTracks = computed(() => {
    const tracks = this.tracks();
    const searchTerm = this.search().toLowerCase();

    if (!searchTerm) return tracks;

    return tracks.filter(track =>
      track.title.toLowerCase().includes(searchTerm) ||
      track.artist.toLowerCase().includes(searchTerm) ||
      track.category.toLowerCase().includes(searchTerm)
    );
  });

  ngOnInit() {
    this.loadTracks();
  }

  private loadTracks() {
    this.isLoading.set(true);
    this.trackService.loadAll().subscribe({
      next: () => this.isLoading.set(false),
      error: err => {
        console.error('Error loading tracks:', err);
        this.isLoading.set(false);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }

  selectTrack(track: TrackMetadata) {
    this.stateService.currentTrack.set(track);
    console.log(track)
  }

  deleteTrack(trackId: string | undefined, trackTitle: string) {
    if (!trackId) return;

    if (!confirm(`Are you sure you want to delete "${trackTitle}"?`)) return;

    this.isDeleting.set(true);

    this.trackService.delete(trackId).subscribe({
      next: () => this.isDeleting.set(false),
      error: err => {
        console.error('Delete failed:', err);
        this.isDeleting.set(false);
      }
    });
  }

  editTrack(track: TrackMetadata) {
    this.stateService.editingTrack.set(track);
    this.stateService.isEditMode.set(true);
    this.stateService.focusedNav.set('update');
  }
}