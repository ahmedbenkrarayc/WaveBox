import { Component, inject } from '@angular/core';
import { StateService } from '../../services/global/state-service';

@Component({
  selector: 'setting-nav',
  imports: [],
  templateUrl: './setting-nav.html',
  styleUrl: './setting-nav.css',
})
export class SettingNav {
  readonly state : StateService  = inject(StateService);
  focused = this.state.focusedNav;

  navigate(to : string) {
    this.state.focusedNav.set(to);
  }
}
