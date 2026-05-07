import { Component, signal, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/**
 * Interfaces matching the C# GetAstronautDutiesByNameResult structure
 */
export interface PersonAstronaut {
  personId: number;
  name: string;
  currentRank?: string;
  currentDutyTitle?: string;
  careerStartDate: string;
  careerEndDate?: string;
}

export interface AstronautDuty {
  id: number;
  dutyName: string;
  dutyTitle: string;
  rank: string;
  dutyStartDate: string;
  dutyEndDate?: string;
}

export interface GetAstronautDutiesByNameResult {
  person: PersonAstronaut | null;
  astronautDuties: AstronautDuty[];
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  private http = inject(HttpClient);

  // State managed via stable Signals
  result = signal<GetAstronautDutiesByNameResult | null>(null);
  isLoading = signal<boolean>(false);
  hasSearched = signal<boolean>(false);

  /**
   * Performs the search by calling the refined C# API endpoint.
   * Uses firstValueFrom to handle the HTTP call as a clean async/await operation.
   */
  async onSearch(name: string): Promise<void> {
    if (!name.trim()) return;

    this.isLoading.set(true);
    this.hasSearched.set(true);

    try {
      // API call to your refined C# Handle method
      const data = await firstValueFrom(
        this.http.get<GetAstronautDutiesByNameResult>(`/api/astronaut/duties/${encodeURIComponent(name)}`)
      );

      this.result.set(data);
    } catch (error) {
      console.error('Search failed:', error);
      this.result.set(null);
    } finally {
      this.isLoading.set(false);
    }
  }
}
