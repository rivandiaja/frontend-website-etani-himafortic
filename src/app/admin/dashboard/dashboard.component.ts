import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Testimonial } from '../../services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <header>
        <h1>Admin Dashboard</h1>
        <button (click)="logout()" class="btn-logout">Logout</button>
      </header>

      <div class="tabs">
        <button [class.active]="activeTab === 'testimonials'" (click)="activeTab = 'testimonials'">
          Testimonials
        </button>
        <button [class.active]="activeTab === 'contacts'" (click)="activeTab = 'contacts'">
          Contacts
        </button>
        <button [class.active]="activeTab === 'gallery'" (click)="activeTab = 'gallery'">
          Gallery
        </button>
        <button [class.active]="activeTab === 'videos'" (click)="activeTab = 'videos'">
          Demo Videos
        </button>
      </div>

      <main>
        <!-- Testimonials Tab -->
        <div *ngIf="activeTab === 'testimonials'" class="tab-content">
          <div class="card">
            <h3>Add New Testimonial</h3>
            <form (ngSubmit)="addTestimonial()">
              <div class="form-row">
                <input
                  type="text"
                  [(ngModel)]="newTestimonial.author_name"
                  name="author_name"
                  placeholder="Name"
                  required
                />
                <input
                  type="text"
                  [(ngModel)]="newTestimonial.author_role"
                  name="author_role"
                  placeholder="Role (e.g. Petani)"
                  required
                />
              </div>
              <textarea
                [(ngModel)]="newTestimonial.quote"
                name="quote"
                placeholder="Quote"
                required
              ></textarea>
              <button type="submit" [disabled]="loading">Add Testimonial</button>
            </form>
          </div>

          <div class="card">
            <h3>Existing Testimonials</h3>
            <table class="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Quote</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let t of testimonials">
                  <td>{{ t.author_name }}</td>
                  <td>{{ t.author_role }}</td>
                  <td>{{ t.quote | slice: 0 : 50 }}...</td>
                  <td>
                    <button class="btn-delete" (click)="deleteTestimonial(t.id)">Delete</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Contacts Tab -->
        <div *ngIf="activeTab === 'contacts'" class="tab-content">
          <div class="card">
            <h3>Contact Submissions</h3>
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let c of contacts">
                  <td>{{ c.created_at | date: 'short' }}</td>
                  <td>{{ c.name }}</td>
                  <td>{{ c.phone || c.email }}</td>
                  <td>{{ c.position }}</td>
                  <td>
                    <button class="btn-delete small" (click)="deleteContact(c.id)">Delete</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Gallery Tab -->
        <div *ngIf="activeTab === 'gallery'" class="tab-content">
          <div class="card">
            <h3>Add New Photo</h3>
            <form (ngSubmit)="addGalleryItem('image')">
              <div class="form-row">
                <input
                  type="text"
                  [(ngModel)]="newGalleryItem.title"
                  name="title"
                  placeholder="Title"
                  required
                />
                <input type="file" (change)="onFileSelected($event)" accept="image/*" required />
              </div>
              <textarea
                [(ngModel)]="newGalleryItem.caption"
                name="caption"
                placeholder="Caption (Optional)"
              ></textarea>
              <button type="submit" [disabled]="loading || !selectedFile">Add Photo</button>
            </form>
          </div>

          <div class="card">
            <h3>Gallery Items</h3>
            <div class="gallery-grid">
              <div class="gallery-item" *ngFor="let item of galleryItems">
                <img [src]="api.backendUrl + item.media_url" [alt]="item.title" />
                <div class="gallery-info">
                  <h4>{{ item.title }}</h4>
                  <p>{{ item.caption }}</p>
                  <button class="btn-delete small" (click)="deleteGalleryItem(item.id)">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Videos Tab -->
        <div *ngIf="activeTab === 'videos'" class="tab-content">
          <div class="card">
            <h3>Add New Demo Video</h3>
            <div class="alert-info">
              <small>Max file size: 50MB. Supported formats: MP4, WebM.</small>
            </div>
            <form (ngSubmit)="addGalleryItem('video')">
              <div class="form-row">
                <input
                  type="text"
                  [(ngModel)]="newVideoItem.title"
                  name="title"
                  placeholder="Title"
                  required
                />
                <input type="file" (change)="onFileSelected($event)" accept="video/*" required />
              </div>
              <textarea
                [(ngModel)]="newVideoItem.caption"
                name="caption"
                placeholder="Caption (Optional)"
              ></textarea>
              <button type="submit" [disabled]="loading || !selectedFile">Add Video</button>
            </form>
          </div>

          <div class="card">
            <h3>Demo Videos</h3>
            <div class="gallery-grid">
              <div class="gallery-item" *ngFor="let item of videoItems">
                <video
                  [src]="api.backendUrl + item.media_url"
                  controls
                  style="width: 100%; height: 150px; object-fit: cover;"
                ></video>
                <div class="gallery-info">
                  <h4>{{ item.title }}</h4>
                  <p>{{ item.caption }}</p>
                  <button class="btn-delete small" (click)="deleteGalleryItem(item.id)">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .dashboard-container {
        padding: 2rem;
        max-width: 1200px;
        margin: 0 auto;
      }
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        border-bottom: 1px solid #eee;
        padding-bottom: 1rem;
      }
      .btn-logout {
        padding: 0.5rem 1rem;
        background: #e74c3c;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      }

      .tabs {
        margin-bottom: 1rem;
        border-bottom: 2px solid #eee;
      }
      .tabs button {
        padding: 0.5rem 1.5rem;
        border: none;
        background: none;
        cursor: pointer;
        font-size: 1rem;
        border-bottom: 2px solid transparent;
        margin-bottom: -2px;
      }
      .tabs button.active {
        border-bottom: 2px solid #27ae60;
        color: #27ae60;
        font-weight: bold;
      }

      .card {
        background: white;
        padding: 1.5rem;
        border: 1px solid #ddd;
        border-radius: 8px;
        margin-bottom: 1rem;
      }
      .form-row {
        display: flex;
        gap: 1rem;
        margin-bottom: 1rem;
      }
      input,
      textarea {
        width: 100%;
        padding: 0.8rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        box-sizing: border-box;
        margin-bottom: 1rem;
      }
      button[type='submit'] {
        background: #27ae60;
        color: white;
        border: none;
        padding: 0.8rem 1.5rem;
        border-radius: 4px;
        cursor: pointer;
      }
      button[disabled] {
        background: #ccc;
        cursor: not-allowed;
      }
      .alert-info {
        background: #e8f6f3;
        color: #0e6655;
        padding: 0.5rem;
        border-radius: 4px;
        margin-bottom: 1rem;
      }

      .data-table {
        width: 100%;
        border-collapse: collapse;
      }
      .data-table th,
      .data-table td {
        padding: 0.8rem;
        text-align: left;
        border-bottom: 1px solid #eee;
      }
      .data-table th {
        background: #f9f9f9;
      }
      .btn-delete {
        background: #e74c3c;
        color: white;
        border: none;
        padding: 0.4rem 0.8rem;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9rem;
      }
      .btn-delete.small {
        font-size: 0.8rem;
        padding: 0.2rem 0.5rem;
        margin-top: 0.5rem;
      }

      /* Gallery Grid */
      .gallery-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 1rem;
      }
      .gallery-item {
        border: 1px solid #eee;
        border-radius: 8px;
        overflow: hidden;
      }
      .gallery-item img,
      .gallery-item video {
        width: 100%;
        height: 150px;
        object-fit: cover;
      }
      .gallery-info {
        padding: 0.5rem;
      }
      .gallery-info h4 {
        margin: 0 0 0.5rem 0;
        font-size: 1rem;
      }

      @media (max-width: 768px) {
        .dashboard-container {
          padding: 1rem;
        }
        header {
          flex-direction: row; /* Keep it side-by-side */
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          text-align: left;
        }
        header h1 {
          font-size: 1.2rem; /* Reduce font size slightly for mobile */
        }
        .tabs {
          display: flex;
          overflow-x: auto;
          white-space: nowrap;
          padding-bottom: 5px;
        }
        .form-row {
          flex-direction: column;
          gap: 0;
        }
        .data-table {
          display: block;
          overflow-x: auto;
          white-space: nowrap;
        }
        .card {
          padding: 1rem;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  activeTab = 'testimonials';
  testimonials: Testimonial[] = [];
  contacts: any[] = [];
  galleryItems: any[] = [];
  videoItems: any[] = [];
  loading = false;

  newTestimonial = {
    author_name: '',
    author_role: '',
    quote: '',
  };

  newGalleryItem = {
    title: '',
    caption: '',
  };

  newVideoItem = {
    title: '',
    caption: '',
  };

  selectedFile: File | null = null;

  constructor(
    public api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.api.getTestimonials().subscribe((res) => {
      this.testimonials = res.data;
      this.cdr.detectChanges();
    });
    this.api.getContacts().subscribe((res) => {
      this.contacts = res.data;
      this.cdr.detectChanges();
    });
    this.api.getGallery('image').subscribe((res) => {
      this.galleryItems = res.data || [];
      this.cdr.detectChanges();
    });
    this.api.getGallery('video').subscribe((res) => {
      this.videoItems = res.data || [];
      this.cdr.detectChanges();
    });
  }

  addTestimonial() {
    this.loading = true;
    this.api.addTestimonial(this.newTestimonial).subscribe({
      next: () => {
        this.loadData();
        this.newTestimonial = { author_name: '', author_role: '', quote: '' };
        this.loading = false;
        alert('Testimonial added!');
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        alert('Failed to add testimonial');
      },
    });
  }

  deleteTestimonial(id: number) {
    if (!confirm('Are you sure?')) return;
    this.api.deleteTestimonial(id).subscribe({
      next: () => this.loadData(),
      error: (err) => alert('Failed to delete'),
    });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  addGalleryItem(type: 'image' | 'video') {
    if (!this.selectedFile) return;

    this.loading = true;
    const formData = new FormData();

    // Choose input based on type
    const input = type === 'image' ? this.newGalleryItem : this.newVideoItem;

    formData.append('title', input.title);
    formData.append('caption', input.caption);
    formData.append('image', this.selectedFile); // Backend accepts 'image' or 'file'
    formData.append('media_type', type);

    this.api.addGalleryItem(formData).subscribe({
      next: () => {
        this.loadData();
        if (type === 'image') {
          this.newGalleryItem = { title: '', caption: '' };
        } else {
          this.newVideoItem = { title: '', caption: '' };
        }
        this.selectedFile = null;
        this.loading = false;
        alert(type === 'image' ? 'Photo added!' : 'Video added!');
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        alert('Failed to add item');
      },
    });
  }

  deleteGalleryItem(id: number) {
    if (!confirm('Are you sure?')) return;
    this.api.deleteGalleryItem(id).subscribe({
      next: () => this.loadData(),
      error: (err) => alert('Failed to delete'),
    });
  }

  deleteContact(id: number) {
    if (!confirm('Delete this contact?')) return;
    this.api.deleteContact(id).subscribe({
      next: () => this.loadData(),
      error: (err) => alert('Failed to delete contact'),
    });
  }

  logout() {
    this.api.logout();
    this.router.navigate(['/admin/login']);
  }
}
