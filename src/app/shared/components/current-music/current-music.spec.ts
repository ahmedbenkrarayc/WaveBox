import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrentMusic } from './current-music';

describe('CurrentMusic', () => {
  let component: CurrentMusic;
  let fixture: ComponentFixture<CurrentMusic>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CurrentMusic]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CurrentMusic);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
