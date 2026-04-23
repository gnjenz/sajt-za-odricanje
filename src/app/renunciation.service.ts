import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface RenunciationEntry {
  id: string;
  submittedBy: string;
  renouncedTarget: string;
  renunciationReason: string;
  likes: number;
}

@Injectable({
  providedIn: 'root'
})
export class RenunciationService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly likedEntriesStorageKey = 'liked-renunciation-entries';
  private readonly entriesSignal = signal<RenunciationEntry[]>([]);
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal('');
  private readonly likedEntriesSignal = signal<string[]>(this.readLikedEntries());
  private hasLoadedEntries = false;
  private loadPromise: Promise<void> | null = null;

  readonly entries = this.entriesSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly errorMessage = this.errorSignal.asReadonly();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      void this.loadEntries();
    }
  }

  async loadEntries(forceReload = false): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (this.hasLoadedEntries && !forceReload) {
      return;
    }

    if (this.loadPromise && !forceReload) {
      await this.loadPromise;
      return;
    }

    this.loadPromise = this.fetchEntries();
    await this.loadPromise;
  }

  async addEntry(entry: RenunciationEntry): Promise<boolean> {
    this.errorSignal.set('');

    try {
      const savedEntry = await firstValueFrom(
        this.http.post<RenunciationEntry>('/api/renunciations', entry)
      );

      this.entriesSignal.update((entries) => [savedEntry, ...entries]);
      this.hasLoadedEntries = true;
      return true;
    } catch (error) {
      console.error('Neuspesno cuvanje objave.', error);
      this.errorSignal.set('Objava nije sacuvana. Pokusaj ponovo.');
      return false;
    }
  }

  async likeEntry(entryId: string): Promise<void> {
    if (this.hasLiked(entryId)) {
      return;
    }

    this.errorSignal.set('');

    try {
      const updatedEntry = await firstValueFrom(
        this.http.patch<RenunciationEntry>(`/api/renunciations/${entryId}/like`, {})
      );

      this.entriesSignal.update((entries) =>
        entries.map((entry) => (entry.id === entryId ? updatedEntry : entry))
      );

      const nextLikedEntries = [...this.likedEntriesSignal(), entryId];
      this.likedEntriesSignal.set(nextLikedEntries);
      this.persistLikedEntries(nextLikedEntries);
    } catch (error) {
      console.error('Neuspesno lajkovanje objave.', error);
      this.errorSignal.set('Lajk trenutno nije moguce sacuvati.');
    }
  }

  hasLiked(entryId: string): boolean {
    return this.likedEntriesSignal().includes(entryId);
  }

  private async fetchEntries(): Promise<void> {
    this.loadingSignal.set(true);
    this.errorSignal.set('');

    try {
      const entries = await firstValueFrom(
        this.http.get<RenunciationEntry[]>('/api/renunciations')
      );

      this.entriesSignal.set(entries);
      this.hasLoadedEntries = true;
    } catch (error) {
      console.error('Neuspesno ucitavanje objava.', error);
      this.errorSignal.set('Objave trenutno ne mogu da se ucitaju.');
    } finally {
      this.loadingSignal.set(false);
      this.loadPromise = null;
    }
  }

  private readLikedEntries(): string[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }

    const storedEntries = localStorage.getItem(this.likedEntriesStorageKey);
    return this.parseStoredValue<string[]>(storedEntries, []);
  }

  private persistLikedEntries(entryIds: string[]): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    localStorage.setItem(this.likedEntriesStorageKey, JSON.stringify(entryIds));
  }

  private parseStoredValue<T>(value: string | null, fallback: T): T {
    if (!value) {
      return fallback;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
}
