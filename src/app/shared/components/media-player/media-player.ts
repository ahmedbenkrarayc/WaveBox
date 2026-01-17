import { Component, inject, OnInit, OnDestroy, effect, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StateService } from '../../services/global/state-service';
import { TrackService } from '../../services/trackservice/track-service';
import { FileService } from '../../services/fileservice/file-service';
import { TrackMetadata } from '../../models/track.model';

@Component({
  selector: 'media-player',
  imports: [CommonModule],
  templateUrl: './media-player.html',
  styleUrl: './media-player.css',
})
export class MediaPlayer implements OnInit, OnDestroy {
  private readonly state = inject(StateService);
  private readonly trackService = inject(TrackService);
  private readonly fileService = inject(FileService);
  private readonly cdr = inject(ChangeDetectorRef);

  private trackEffect = effect(() => {
    const track = this.state.currentTrack();
    this.currentTrack = track;
    if (track && track.audioUrl) {
      this.loadAudio(Number(track.audioUrl));
    } else {
      this.resetAudio();
    }
  });
  
  currentTrack: TrackMetadata | null = null;
  audioUrl: string | null = null;
  audio: HTMLAudioElement | null = null;
  
  isPlaying = false;
  currentTime = 0;
  duration = 0;
  progress = 0;

  ngOnInit() {
    const initialTrack = this.state.currentTrack();
    this.currentTrack = initialTrack;
    if (initialTrack && initialTrack.audioUrl) {
      this.loadAudio(Number(initialTrack.audioUrl));
    }
  }

  ngOnDestroy() {
    this.trackEffect.destroy();
    this.resetAudio();
  }

  private async loadAudio(audioId: number) {
    try {
      this.resetAudio();

      const audioBlob = await this.fileService.getFile(audioId).toPromise();
      
      if (audioBlob) {
        const objectUrl = URL.createObjectURL(audioBlob);
        this.audioUrl = objectUrl;
        
        this.audio = new Audio(objectUrl);
        
        this.setupAudioEvents();
      } else {
        console.error('Audio blob not found for id:', audioId);
      }
    } catch (error) {
      console.error('Error loading audio:', error);
    }
  }

  private setupAudioEvents() {
    if (!this.audio) return;

    this.audio.addEventListener('loadedmetadata', () => {
      this.duration = this.audio?.duration || 0;
      this.cdr.detectChanges();
    });

    this.audio.addEventListener('timeupdate', () => {
      this.updateProgress();
      this.cdr.detectChanges();
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.cdr.detectChanges();
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.cdr.detectChanges();
    });

    this.audio.addEventListener('ended', () => {
      this.isPlaying = false;
      this.playNextTrack();
    });
  }

  private updateProgress() {
    if (this.audio) {
      this.currentTime = this.audio.currentTime;
      this.duration = this.audio.duration || 0;
      this.progress = this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
    }
  }

  private resetAudio() {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio.load();
    }
    
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl);
    }
    
    this.audio = null;
    this.audioUrl = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 0;
    this.progress = 0;
  }

  togglePlay() {
    if (!this.audio) return;

    if (this.isPlaying) {
      this.audio.pause();
    } else {
      this.audio.play().catch(error => {
        console.error('Error playing audio:', error);
      });
    }
  }

  seek(event: MouseEvent) {
    if (!this.audio || !this.duration) return;

    const progressBar = event.currentTarget as HTMLElement;
    const rect = progressBar.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = Math.min(Math.max(clickX / rect.width, 0), 1);
    
    const newTime = percentage * this.duration;
    this.audio.currentTime = newTime;
    this.currentTime = newTime;
    this.progress = percentage * 100;
    this.cdr.detectChanges();
  }

  skipBackwardTime() {
    if (!this.audio) return;
    const newTime = Math.max(0, this.currentTime - 10);
    this.audio.currentTime = newTime;
    this.currentTime = newTime;
    this.cdr.detectChanges();
  }

  skipForwardTime() {
    if (!this.audio || !this.duration) return;
    const newTime = Math.min(this.duration, this.currentTime + 10);
    this.audio.currentTime = newTime;
    this.currentTime = newTime;
    this.cdr.detectChanges();
  }

  playPreviousTrack() {
    if (!this.currentTrack) return;
    
    const tracks = this.trackService.tracksSnapshot;
    if (tracks.length === 0) return;
    
    const currentIndex = tracks.findIndex(track => track.id === this.currentTrack?.id);
    let previousIndex: number;
    
    if (currentIndex === -1) {
      previousIndex = 0;
    } else if (currentIndex === 0) {
      previousIndex = tracks.length - 1;
    } else {
      previousIndex = currentIndex - 1;
    }
    
    this.state.currentTrack.set(tracks[previousIndex]);
  }

  playNextTrack() {
    if (!this.currentTrack) return;
    
    const tracks = this.trackService.tracksSnapshot;
    if (tracks.length === 0) return;
    
    const currentIndex = tracks.findIndex(track => track.id === this.currentTrack?.id);
    let nextIndex: number;
    
    if (currentIndex === -1) {
      nextIndex = 0;
    } else if (currentIndex === tracks.length - 1) {
      nextIndex = 0;
    } else {
      nextIndex = currentIndex + 1;
    }
    
    this.state.currentTrack.set(tracks[nextIndex]);
  }

  formatTime(seconds: number): string {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  getTrackTitle(): string {
    return this.currentTrack?.title || 'No track selected';
  }

  getArtistName(): string {
    return this.currentTrack?.artist || 'Unknown Artist';
  }
}