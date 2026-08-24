import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  loading = true;
  saving = false;
  errorMsg = '';
  profile: any = null;
  form = { name: '', phone: '' };

  constructor(
    private auth: AuthService,
    private toast: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    this.auth.me().subscribe({
      next: user => {
        this.profile = user;
        this.form = { name: user.name || '', phone: user.phone || '' };
        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Could not load your profile.';
      }
    });
  }

  save() {
    if (!this.form.name.trim()) {
      this.errorMsg = 'Name is required.';
      return;
    }

    this.saving = true;
    this.errorMsg = '';
    this.auth.updateProfile({
      name: this.form.name.trim(),
      phone: this.form.phone.trim() || undefined
    }).subscribe({
      next: user => {
        this.profile = user;
        localStorage.setItem('cx_user', JSON.stringify(user));
        this.saving = false;
        this.toast.success('Profile updated successfully.');
      },
      error: err => {
        this.saving = false;
        this.errorMsg = err.error?.message || 'Could not update your profile.';
      }
    });
  }

  goBack() {
    this.router.navigate(['/']);
  }
}
