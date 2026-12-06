import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccservicesComponent } from './accservices.component';

describe('AccservicesComponent', () => {
  let component: AccservicesComponent;
  let fixture: ComponentFixture<AccservicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AccservicesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AccservicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
