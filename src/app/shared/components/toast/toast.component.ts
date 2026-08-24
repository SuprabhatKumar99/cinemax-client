// src/app/shared/components/toast/toast.component.ts
import { Component } from '@angular/core';
import { Toast, ToastService } from '../../../core/services/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.scss']
})
export class ToastComponent {
  toasts$: Observable<Toast[]>;
  constructor(private toastService: ToastService) {
    this.toasts$ = this.toastService.toasts$;
  }
  dismiss(id: number) { this.toastService.dismiss(id); }
  trackById(_: number, t: Toast) { return t.id; }
}
