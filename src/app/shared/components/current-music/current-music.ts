import { Component, ViewChild, ElementRef } from '@angular/core';
import { Modal } from './../modal/modal';

@Component({
  selector: 'current-music',
  imports: [Modal],
  templateUrl: './current-music.html',
  styleUrl: './current-music.css',
})
export class CurrentMusic {
  @ViewChild('modal') modalRef!: Modal;

  openModal() {
    this.modalRef.openModal();
  }
}
