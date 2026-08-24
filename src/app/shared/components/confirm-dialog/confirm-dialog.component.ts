import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { ConfirmDialog, ConfirmDialogService } from '../../../core/services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss']
})
export class ConfirmDialogComponent {
  dialog$: Observable<ConfirmDialog | null>;

  constructor(private confirmDialogService: ConfirmDialogService) {
    this.dialog$ = this.confirmDialogService.dialog$;
  }

  confirm() {
    this.confirmDialogService.close(true);
  }

  cancel() {
    this.confirmDialogService.close(false);
  }
}
