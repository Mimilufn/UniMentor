import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BuscarTutores } from './buscar-tutores';

describe('BuscarTutores', () => {
  let component: BuscarTutores;
  let fixture: ComponentFixture<BuscarTutores>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscarTutores],
    }).compileComponents();

    fixture = TestBed.createComponent(BuscarTutores);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
