import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RenunciationService } from '../renunciation.service';

@Component({
  selector: 'app-start',
  imports: [CommonModule],
  templateUrl: './start.component.html',
  styleUrl: './start.component.css'
})
export class StartComponent {
  private readonly renunciationService = inject(RenunciationService);
  private readonly router = inject(Router);
  protected readonly errorMessage = this.renunciationService.errorMessage;
  submittedBy = '';
  renouncedTarget = '';
  renunciationReason = '';
  showPreview = false;

  async onSubmit(submittedBy: string, renouncedTarget: string, renunciationReason: string): Promise<void> {
    this.submittedBy = submittedBy.trim();
    this.renouncedTarget = renouncedTarget.trim();
    this.renunciationReason = renunciationReason.trim();
    this.showPreview = this.submittedBy.length > 0 && this.renouncedTarget.length > 0;

    if (!this.showPreview) {
      return;
    }

    const isSaved = await this.renunciationService.addEntry({
      id: this.createEntryId(),
      submittedBy: this.submittedBy,
      renouncedTarget: this.renouncedTarget,
      renunciationReason: this.renunciationReason,
      likes: 0
    });

    if (isSaved) {
      void this.router.navigateByUrl('/katalog-odricanja');
    }
  }

  private createEntryId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}
