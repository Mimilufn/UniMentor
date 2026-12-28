import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MisTutorias } from './mis-tutorias';

describe('MisTutorias', () => {
  let component: MisTutorias;
  let fixture: ComponentFixture<MisTutorias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisTutorias],
    }).compileComponents();

    fixture = TestBed.createComponent(MisTutorias);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
