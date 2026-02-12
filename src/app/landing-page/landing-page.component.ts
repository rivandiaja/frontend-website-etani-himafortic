import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  AfterViewInit,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css',
})
export class LandingPageComponent implements OnInit, AfterViewInit {
  private observer: IntersectionObserver | null = null;
  // Sensor Data
  temperature: number = 28.0; // Changed to number
  humidity: number = 65; // Changed to number

  // Data from API
  testimonials: any[] = [];
  galleryItems: any[] = [];
  demoVideos: any[] = [];

  // Form Data
  joinForm = {
    name: '',
    contact: '',
    role: 'Desa Pilot Project',
  };
  isSubmitting: boolean = false;

  // Mobile Menu
  isMenuOpen: boolean = false;

  // Current Year
  currentYear: number = new Date().getFullYear();

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.fetchTestimonials();
    this.fetchGallery();
    this.fetchDemoVideos();

    // Simulate sensor updates
    setInterval(() => {
      this.temperature = 28 + Math.random() * 2 - 1;
      this.humidity = 75 + Math.random() * 5 - 2.5;
      this.temperature = parseFloat(this.temperature.toFixed(1));
      this.humidity = Math.round(this.humidity);
    }, 5000);
  }

  fetchTestimonials() {
    this.api.getTestimonials().subscribe({
      next: (res) => {
        console.log('Testimonials loaded:', res.data);
        this.testimonials = res.data || [];
        this.cdr.detectChanges(); // Force update

        // Wait for DOM update then observe new elements
        setTimeout(() => {
          const elements = document.querySelectorAll('.t-card');
          this.observeElements(elements);
        }, 100);
      },
      error: (err) => {
        console.error('Error fetching testimonials:', err);
        this.testimonials = []; // Fallback to empty
      },
    });
  }

  fetchGallery() {
    this.api.getGallery('image').subscribe({
      next: (res) => {
        console.log('Gallery items loaded:', res.data);
        this.galleryItems = res.data || [];
        this.cdr.detectChanges(); // Force update

        // Wait for DOM update
        setTimeout(() => {
          const elements = document.querySelectorAll('.gallery-item');
          this.observeElements(elements);
        }, 100);
      },
      error: (err) => {
        console.error('Error fetching gallery:', err);
        this.galleryItems = [];
      },
    });
  }

  fetchDemoVideos() {
    this.api.getGallery('video').subscribe({
      next: (res) => {
        this.demoVideos = res.data || [];
        this.cdr.detectChanges(); // Force update

        // Wait for DOM update
        setTimeout(() => {
          const elements = document.querySelectorAll('.video-card');
          this.observeElements(elements);
        }, 100);
      },
      error: (err) => {
        console.error('Error fetching demo videos:', err);
        this.demoVideos = [];
      },
    });
  }

  ngAfterViewInit(): void {
    this.initScrollAnimations();
    this.initStickyNavbar();
  }

  // 1. Sensor Simulation
  startSensorSimulation() {
    setInterval(() => {
      // Randomize sensor values slightly
      const temp = parseFloat((26 + Math.random() * 4).toFixed(1)); // 26 - 30 deg C
      const hum = Math.round(60 + Math.random() * 10); // 60 - 70 %

      this.temperature = temp;
      this.humidity = hum;
    }, 3000);
  }

  // 2. Scroll Animation
  initScrollAnimations() {
    const observerOptions = {
      root: null,
      threshold: 0.15,
      rootMargin: '0px',
    };

    // Observer is set up, but we don't observe everything blindly anymore.
    // Instead we observe static elements here, and dynamic elements after they load.

    // Static elements
    const staticElements = document.querySelectorAll(
      '.hero-content, .feature-card, .section-title, .split-layout, .tech-wrapper, .timeline-item, .cta-box',
    );
    this.observeElements(staticElements);
  }

  observeElements(elements: NodeListOf<Element> | Element[] | any) {
    if (!elements || elements.length === 0) return;

    // Ensure we have an observer
    if (!this.observer) {
      const observerOptions = {
        root: null,
        threshold: 0.1, // Trigger sooner
        rootMargin: '0px 0px -50px 0px',
      };

      this.observer = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
          }
        });
      }, observerOptions);
    }

    // Convert NodeList to array if needed to iterate
    const elArray = elements instanceof NodeList ? Array.from(elements) : elements;

    elArray.forEach((el: any) => {
      // Only observe if not already active to avoid re-animating
      if (!el.classList.contains('active')) {
        el.classList.add('reveal'); // Ensure class exists
        this.observer?.observe(el);
      }
    });
  }

  // 3. Sticky Navbar
  initStickyNavbar() {
    const navbar = document.querySelector('.navbar') as HTMLElement;
    if (!navbar) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
      } else {
        navbar.style.boxShadow = 'none';
      }
    });
  }

  // 4. Form Submission
  onSubmit() {
    if (this.isSubmitting) return;
    this.isSubmitting = true;

    this.api.submitContact(this.joinForm).subscribe({
      next: (res) => {
        alert(
          `Terima kasih, ${this.joinForm.name}! Pendaftaran Anda telah kami terima. Tim HIMAFORTIC akan segera menghubungi Anda.`,
        );
        this.joinForm = { name: '', contact: '', role: 'Desa Pilot Project' }; // Reset form
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error('Error submitting contact:', err);
        alert('Maaf, terjadi kesalahan saat mengirim data. Silakan coba lagi.');
        this.isSubmitting = false;
      },
    });
  }

  // 5. Mobile Menu
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  // Smooth Scroll Helper
  scrollTo(elementId: string) {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      this.isMenuOpen = false; // Close menu on selection
    }
  }

  getMediaUrl(url: string): string {
    if (url.startsWith('http')) return url;
    return `${this.api.backendUrl}${url}`;
  }
}
