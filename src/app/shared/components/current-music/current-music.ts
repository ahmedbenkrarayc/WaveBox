import { Component, ViewChild, inject, OnInit, OnDestroy } from '@angular/core';
import { Modal } from './../modal/modal';
import { SettingNav } from './../../../shared/components/setting-nav/setting-nav';
import { TrackCreate } from './../../../features/library/track-create/track-create';
import { TrackList } from './../../../features/library/track-list/track-list';
import { TrackUpdate } from './../../../features/library/track-update/track-update';
import { StateService } from '../../services/global/state-service';
import { TrackService } from '../../services/trackservice/track-service';
import { TrackMetadata } from '../../models/track.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'current-music',
  imports: [
    Modal,
    SettingNav,
    TrackCreate,
    TrackList,
    TrackUpdate
  ],
  templateUrl: './current-music.html',
  styleUrl: './current-music.css',
})
export class CurrentMusic implements OnInit, OnDestroy {
  readonly state = inject(StateService);
  private readonly trackService = inject(TrackService);
  private subscription!: Subscription;
  
  defaultThumbnail = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9rMeO7ak69ZrSsIlCHtNfZv2Fie-ki1oYVNpfTPv8FzpNWZyiFtPX68UChyc7pKObJx6lEI4ye1hckQhmC4Iw5Cu8nWGIzUoZaTbkUQ&s=10';
  
  @ViewChild('modal') modalRef!: Modal;

  ngOnInit() {
    this.subscription = this.trackService.tracks$.subscribe(tracks => {
      if (!this.state.currentTrack() && tracks && tracks.length > 0) {
        this.state.currentTrack.set(tracks[0]);
      }
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  getTrackImage(): string {
    return this.state.currentTrack()?.imageUrl || this.defaultThumbnail;
  }

  getTrackTitle(): string {
    return this.state.currentTrack()?.title || 'No tracks available';
  }

  getTrackInfo(): string {
    const currentTrack = this.state.currentTrack();
    if (currentTrack) {
      const artist = currentTrack.artist || 'Unknown Artist';
      return `${artist} • ${currentTrack.category}`;
    }
    return 'Artist • Duration';
  }

  openModal() {
    this.modalRef.openModal();
  }
}