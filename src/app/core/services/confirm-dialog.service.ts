import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ConfirmDialog {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  resolve: (confirmed: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {

  private dialogSubject = new BehaviorSubject<ConfirmDialog | null>(null);
  dialog$ = this.dialogSubject.asObservable();

  confirm(
    message: string,
    title = 'Please confirm',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel'
  ): Observable<boolean> {
    return new Observable<boolean>(subscriber => {
      const dialog: ConfirmDialog = {
        title,
        message,
        confirmLabel,
        cancelLabel,
        resolve: confirmed => {
          subscriber.next(confirmed);
          subscriber.complete();
          this.dialogSubject.next(null);
        }
      };

      this.dialogSubject.next(dialog);
    });
  }

  close(confirmed: boolean) {
    const dialog = this.dialogSubject.getValue();
    if (dialog) {
      dialog.resolve(confirmed);
    }
  }
}
