import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PerfilTutor } from './perfil-tutor';

describe('PerfilTutor', () => {
  let component: PerfilTutor;
  let fixture: ComponentFixture<PerfilTutor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilTutor],
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilTutor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
