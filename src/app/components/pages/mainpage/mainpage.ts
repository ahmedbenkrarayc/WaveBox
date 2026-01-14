import { Component } from '@angular/core';
import { CurrentMusic } from './../../../shared/components/current-music/current-music';
import { MediaPlayer } from './../../../shared/components/media-player/media-player';

@Component({
  selector: 'app-mainpage',
  imports: [
    CurrentMusic,
    MediaPlayer
  ],
  templateUrl: './mainpage.html',
  styleUrl: './mainpage.css',
})
export class Mainpage {

}
