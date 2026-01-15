import { Component, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-modal',
  imports: [],
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal {
  @ViewChild('main') mainRef! : ElementRef; 

  closeModal(e : MouseEvent) {
    e.stopPropagation()
    const closeButton = e.currentTarget as HTMLElement;
    closeButton.parentElement?.parentElement?.classList.add('hidden')
  }

  openModal() {
    const main = this.mainRef.nativeElement as HTMLElement; 
    main.parentElement?.classList.remove('hidden');
  }
}
