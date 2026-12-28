import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardTutor } from './dashboard-tutor';

describe('DashboardTutor', () => {
  let component: DashboardTutor;
  let fixture: ComponentFixture<DashboardTutor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardTutor],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardTutor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
