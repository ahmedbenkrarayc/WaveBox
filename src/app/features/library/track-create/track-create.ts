import { Component, inject } from '@angular/core';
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
import { TrackMetadata } from '../../../shared/models/track.model';

@Component({
  selector: 'track-create',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './track-create.html',
  styleUrl: './track-create.css',
})
export class TrackCreate {
  private readonly fb = inject(FormBuilder);
  private readonly trackService = inject(TrackService);
  private readonly fileService = inject(FileService);

  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;


  readonly form: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    artist: ['', [Validators.required, Validators.minLength(3)]],
    image: [null as File | null, [Validators.required, this.imageValidator]],
    audio: [null as File | null, [Validators.required, this.audioValidator]],
    category: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.maxLength(200)]],
  });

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

    this.form.get('image')!.setValue(file);
    this.form.get('image')!.updateValueAndValidity();
  }

  get imageErrors(): string | null {
    const errors = this.form.get('image')?.errors;
    if (!errors) return null;

    if (errors['required']) return 'Image is required';
    if (errors['invalidType']) return 'Only PNG, JPEG, JPG, or GIF are allowed';
    if (errors['fileTooLarge']) return 'File size must be less than 2MB';

    return null;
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

    this.form.get('audio')!.setValue(file);
    this.form.get('audio')!.updateValueAndValidity();
  }

  get audioErrors(): string | null {
    const errors = this.form.get('audio')?.errors;
    if (!errors) return null;

    if (errors['required']) return 'Audio file is required';
    if (errors['invalidType']) return 'Only MP3, WAV, or OGG files are allowed';
    if (errors['fileTooLarge']) return 'Audio size must be less than 10MB';

    return null;
  }

  /* ================= SUBMIT ================= */

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const imageFile: File = this.form.value.image;
    const audioFile: File = this.form.value.audio;

    this.fileService.saveFile(imageFile, 'image').subscribe({
      next: imageId => {
        this.fileService.saveFile(audioFile, 'audio').subscribe({
          next: audioId => {
            const track: TrackMetadata = {
              title: this.form.value.title,
              artist: this.form.value.artist,
              category: this.form.value.category,
              description: this.form.value.description,
              imageUrl: String(imageId),
              audioUrl: String(audioId),
              createdAt: new Date().toISOString()
            };

            this.trackService.create(track).subscribe({
              next: () => {
                this.successMessage = 'Track created successfully';
                this.form.reset();
                this.isLoading = false;
              },
              error: () => {
                this.errorMessage = 'Failed to create track';
                this.isLoading = false;
              }
            });
          },
          error: () => {
            this.errorMessage = 'Failed to upload audio file';
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'Failed to upload image file';
        this.isLoading = false;
      }
    });
  }

}
