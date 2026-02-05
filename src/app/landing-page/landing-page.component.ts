import { Component, ElementRef, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css',
})
export class LandingPageComponent implements OnInit, AfterViewInit {
  // Sensor Data
  temperature: string = '28.0';
  humidity: string = '65';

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

  constructor() {}

  ngOnInit(): void {
    this.startSensorSimulation();
  }

  ngAfterViewInit(): void {
    this.initScrollAnimations();
    this.initStickyNavbar();
  }

  // 1. Sensor Simulation
  startSensorSimulation() {
    setInterval(() => {
      // Randomize sensor values slightly
      const temp = (26 + Math.random() * 4).toFixed(1); // 26 - 30 deg C
      const hum = (60 + Math.random() * 10).toFixed(0); // 60 - 70 %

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

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll(
      '.card, .feature-card, .section-title, .split-layout, .tech-wrapper, .timeline-item',
    );
    elements.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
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
    this.isSubmitting = true;

    // Simulate API call
    setTimeout(() => {
      alert(
        `Terima kasih, ${this.joinForm.name}! Pendaftaran Anda telah kami terima. Tim HIMAFORTIC akan segera menghubungi Anda.`,
      );
      this.isSubmitting = false;
      this.joinForm = { name: '', contact: '', role: 'Desa Pilot Project' }; // Reset form
    }, 1500);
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
}
