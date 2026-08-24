// src/app/core/services/toast.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Toast {
  id:       number;
  type:     'success' | 'error' | 'info' | 'warning';
  message:  string;
  duration: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {

  private idCounter = 0;
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  toasts$ = this.toastsSubject.asObservable();

  success(message: string, duration = 3500) { this.show('success', message, duration); }
  error  (message: string, duration = 5000) { this.show('error',   message, duration); }
  info   (message: string, duration = 3000) { this.show('info',    message, duration); }
  warning(message: string, duration = 4000) { this.show('warning', message, duration); }

  private show(type: Toast['type'], message: string, duration: number) {
    const id    = ++this.idCounter;
    const toast = { id, type, message, duration };
    const current = this.toastsSubject.getValue();
    this.toastsSubject.next([...current, toast]);

    setTimeout(() => this.dismiss(id), duration);
  }

  dismiss(id: number) {
    const current = this.toastsSubject.getValue();
    this.toastsSubject.next(current.filter(t => t.id !== id));
  }
}
