import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrackCreate } from './track-create';

describe('TrackCreate', () => {
  let component: TrackCreate;
  let fixture: ComponentFixture<TrackCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackCreate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrackCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
