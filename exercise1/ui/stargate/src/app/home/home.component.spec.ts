import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HomeComponent, GetAstronautDutiesByNameResult } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let httpMock: HttpTestingController;

  const mockResult: GetAstronautDutiesByNameResult = {
    person: {
      personId: 1,
      name: 'John Doe',
      currentRank: 'Commander',
      currentDutyTitle: 'Lead Pilot',
      careerStartDate: '2020-01-01'
    },
    astronautDuties: [
      { id: 101, dutyName: 'Mission A', dutyTitle: 'Pilot', rank: 'Capt', dutyStartDate: '2020-01-01' }
    ]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify(); // Ensure no outstanding requests
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should start with default signal values', () => {
    expect(component.result()).toBeNull();
    expect(component.isLoading()).toBeFalse();
    expect(component.hasSearched()).toBeFalse();
  });

  it('should not perform search if name is empty', async () => {
    await component.onSearch('   ');
    expect(component.isLoading()).toBeFalse();
    httpMock.expectNone(() => true);
  });

  it('should update signals on successful search', async () => {
    const searchPromise = component.onSearch('John Doe');

    // Check loading state
    expect(component.isLoading()).toBeTrue();

    const req = httpMock.expectOne('/api/astronaut/duties/John%20Doe');
    expect(req.request.method).toBe('GET');
    req.flush(mockResult);

    await searchPromise;

    expect(component.isLoading()).toBeFalse();
    expect(component.result()).toEqual(mockResult);
    expect(component.hasSearched()).toBeTrue();
  });

  it('should handle API errors gracefully', async () => {
    const searchPromise = component.onSearch('Unknown');

    const req = httpMock.expectOne('/api/astronaut/duties/Unknown');
    req.error(new ProgressEvent('Network error'));

    await searchPromise;

    expect(component.isLoading()).toBeFalse();
    expect(component.result()).toBeNull();
    expect(component.hasSearched()).toBeTrue();
  });

  it('should encode names with special characters for the URL', async () => {
    const searchPromise = component.onSearch('O\'Neil');
    httpMock.expectOne('/api/astronaut/duties/O%27Neil').flush(mockResult);
    await searchPromise;
  });
});
