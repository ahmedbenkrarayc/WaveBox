import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrackUpdate } from './track-update';

describe('TrackUpdate', () => {
  let component: TrackUpdate;
  let fixture: ComponentFixture<TrackUpdate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackUpdate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrackUpdate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
