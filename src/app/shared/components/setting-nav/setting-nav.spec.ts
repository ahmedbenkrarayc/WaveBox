import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingNav } from './setting-nav';

describe('SettingNav', () => {
  let component: SettingNav;
  let fixture: ComponentFixture<SettingNav>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingNav]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettingNav);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
