import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RenunciationService } from '../renunciation.service';

@Component({
  selector: 'app-catalog',
  imports: [CommonModule],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.css'
})
export class CatalogComponent implements OnInit {
  protected readonly renunciationService = inject(RenunciationService);
  protected readonly entries = this.renunciationService.entries;
  protected readonly isLoading = this.renunciationService.isLoading;
  protected readonly errorMessage = this.renunciationService.errorMessage;

  async ngOnInit(): Promise<void> {
    await this.renunciationService.loadEntries();
  }

  protected async likeEntry(entryId: string): Promise<void> {
    await this.renunciationService.likeEntry(entryId);
  }

  protected hasLiked(entryId: string): boolean {
    return this.renunciationService.hasLiked(entryId);
  }
}
