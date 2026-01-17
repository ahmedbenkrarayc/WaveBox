import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ReactiveFormsModule
} from '@angular/forms';
import { FileService } from '../../../shared/services/fileservice/file-service';
import { TrackService } from '../../../shared/services/trackservice/track-service';
import { StateService } from '../../../shared/services/global/state-service';
import { TrackMetadata } from '../../../shared/models/track.model';

@Component({
  selector: 'track-update',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './track-update.html',
  styleUrl: './track-update.css',
})
export class TrackUpdate implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly trackService = inject(TrackService);
  private readonly fileService = inject(FileService);
  private readonly stateService = inject(StateService);

  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  currentTrackId: string | null = null;
  originalTrack: TrackMetadata | null = null;

  // Track current files for editing
  currentImageFile: File | null = null;
  currentAudioFile: File | null = null;
  hasImageChanged = false;
  hasAudioChanged = false;

  readonly form: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    artist: ['', [Validators.required, Validators.minLength(3)]],
    image: [null as File | null],
    audio: [null as File | null],
    category: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.maxLength(200)]],
  });

  ngOnInit() {
    this.loadTrackForEditing();
  }

  private loadTrackForEditing() {
    const track = this.stateService.editingTrack();
    if (!track) {
      this.errorMessage = 'No track selected for editing';
      return;
    }

    this.originalTrack = track;
    this.currentTrackId = track.id || null;
    
    this.form.patchValue({
      title: track.title,
      artist: track.artist,
      category: track.category,
      description: track.description || ''
    });

    this.currentImageFile = null;
    this.currentAudioFile = null;
    this.hasImageChanged = false;
    this.hasAudioChanged = false;
  }

  /* ================= IMAGE ================= */

  imageValidator(control: AbstractControl): ValidationErrors | null {
    const file = control.value;
    if (!file) return null;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];
    if (!allowedTypes.includes(file.type)) return { invalidType: true };

    if (file.size > 2 * 1024 * 1024) return { fileTooLarge: true };

    return null;
  }

  onImageChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const errors = this.imageValidator({ value: file } as AbstractControl);
    if (errors) {
      if (errors['invalidType']) {
        this.errorMessage = 'Only PNG, JPEG, JPG, or GIF are allowed';
      } else if (errors['fileTooLarge']) {
        this.errorMessage = 'File size must be less than 2MB';
      }
      return;
    }

    this.form.get('image')!.setValue(file);
    this.currentImageFile = file;
    this.hasImageChanged = true;
    this.errorMessage = null;
  }

  /* ================= AUDIO ================= */

  audioValidator(control: AbstractControl): ValidationErrors | null {
    const file = control.value;
    if (!file) return null;

    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];
    if (!allowedTypes.includes(file.type)) return { invalidType: true };

    if (file.size > 10 * 1024 * 1024) return { fileTooLarge: true };

    return null;
  }

  onAudioChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const errors = this.audioValidator({ value: file } as AbstractControl);
    if (errors) {
      if (errors['invalidType']) {
        this.errorMessage = 'Only MP3, WAV, or OGG files are allowed';
      } else if (errors['fileTooLarge']) {
        this.errorMessage = 'Audio size must be less than 10MB';
      }
      return;
    }

    this.form.get('audio')!.setValue(file);
    this.currentAudioFile = file;
    this.hasAudioChanged = true;
    this.errorMessage = null;
  }

  /* ================= SUBMIT ================= */

  onSubmit(): void {
    if (this.form.invalid || !this.currentTrackId || !this.originalTrack) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const updatedTrack: TrackMetadata = {
      ...this.originalTrack,
      title: this.form.value.title,
      artist: this.form.value.artist,
      category: this.form.value.category,
      description: this.form.value.description,
      imageUrl: (Number(this.originalTrack.audioUrl) - 1).toString()
    };

    this.updateFilesSequentially(updatedTrack);
  }

  private updateFilesSequentially(track: TrackMetadata) {
    if (this.hasImageChanged && this.currentImageFile) {
      this.fileService.saveFile(this.currentImageFile, 'image').subscribe({
        next: imageId => {
          track.imageUrl = String(imageId);
          this.updateAudioFile(track);
        },
        error: () => {
          this.errorMessage = 'Failed to upload new image';
          this.isLoading = false;
        }
      });
    } else {
      this.updateAudioFile(track);
    }
  }

  private updateAudioFile(track: TrackMetadata) {
    if (this.hasAudioChanged && this.currentAudioFile) {
      this.fileService.saveFile(this.currentAudioFile, 'audio').subscribe({
        next: audioId => {
          track.audioUrl = String(audioId);
          this.sendUpdateToServer(track);
        },
        error: () => {
          this.errorMessage = 'Failed to upload new audio';
          this.isLoading = false;
        }
      });
    } else {
      this.sendUpdateToServer(track);
    }
  }

  private sendUpdateToServer(track: TrackMetadata) {
    if (!this.currentTrackId) return;

    this.trackService.update(this.currentTrackId, track).subscribe({
      next: (updatedTrack) => {
        this.successMessage = 'Track updated successfully';
        this.isLoading = false;
        
        setTimeout(() => {
          this.stateService.isEditMode.set(false);
          this.stateService.editingTrack.set(null);
          this.stateService.focusedNav.set('list');
        }, 1500);
      },
      error: (error) => {
        console.error('Update error:', error);
        this.errorMessage = 'Failed to update track. Please try again.';
        this.isLoading = false;
      }
    });
  }

  cancelEdit() {
    this.stateService.isEditMode.set(false);
    this.stateService.editingTrack.set(null);
    this.stateService.focusedNav.set('list');
  }
}