// Simple Component Loader
async function loadComponents() {
    const componentElements = document.querySelectorAll('[data-component]');

    for (const element of componentElements) {
        const componentName = element.getAttribute('data-component');

        try {
            const response = await fetch(`./components/${componentName}.html`);
            const html = await response.text();
            element.innerHTML = html;
            console.log(`✅ Loaded: ${componentName}`);
        } catch (error) {
            console.error(`❌ Failed to load: ${componentName}`, error);
            element.innerHTML = `<div class="text-red-500 p-4">Error loading ${componentName}</div>`;
        }
    }

    console.log('🎉 All components loaded!');
}

function initNavigation() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    // Components may fail to load; guard to avoid runtime errors
    if (!mobileMenuBtn || !mobileMenu) {
        console.warn('Navigation could not be initialized (missing elements).');
        return;
    }

    const menuSpans = mobileMenuBtn.querySelectorAll('span');
    let isMenuOpen = false;

    // Toggle Mobile Menu
    mobileMenuBtn.addEventListener('click', function() {
        isMenuOpen = !isMenuOpen;

        if (isMenuOpen) {
            mobileMenu.style.maxHeight = mobileMenu.scrollHeight + 'px';
            mobileMenu.classList.add('border-t', 'border-gray-200');

            menuSpans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            menuSpans[1].style.opacity = '0';
            menuSpans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
        } else {
            mobileMenu.style.maxHeight = '0';
            mobileMenu.classList.remove('border-t', 'border-gray-200');

            menuSpans[0].style.transform = 'none';
            menuSpans[1].style.opacity = '1';
            menuSpans[2].style.transform = 'none';
        }
    });

    // Close menu when clicking a link
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.style.maxHeight = '0';
            mobileMenu.classList.remove('border-t', 'border-gray-200');
            isMenuOpen = false;

            menuSpans[0].style.transform = 'none';
            menuSpans[1].style.opacity = '1';
            menuSpans[2].style.transform = 'none';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(event) {
        if (!mobileMenu.contains(event.target) &&
            !mobileMenuBtn.contains(event.target) &&
            isMenuOpen) {

            mobileMenu.style.maxHeight = '0';
            mobileMenu.classList.remove('border-t', 'border-gray-200');
            isMenuOpen = false;

            menuSpans[0].style.transform = 'none';
            menuSpans[1].style.opacity = '1';
            menuSpans[2].style.transform = 'none';
        }
    });

    // Highlight active link on scroll
    window.addEventListener('scroll', function() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
}

function initTabs() {
    const uniqueGroups = new Set(
        Array.from(document.querySelectorAll('[data-tabs-group]')).map(btn =>
            btn.getAttribute('data-tabs-group')
        )
    );

    uniqueGroups.forEach(groupName => {
        const triggers = document.querySelectorAll(`[data-tabs-group="${groupName}"]`);
        const panels = document.querySelectorAll(`[data-tab-panel^="${groupName}"]`);

        const activate = (target) => {
            triggers.forEach(btn => btn.classList.remove('is-active'));
            panels.forEach(panel => panel.classList.add('hidden'));

            const activeTrigger = Array.from(triggers).find(btn => btn.getAttribute('data-tab-trigger') === target);
            const activePanel = Array.from(panels).find(panel => panel.getAttribute('data-tab-panel') === target);

            if (activeTrigger) activeTrigger.classList.add('is-active');
            if (activePanel) activePanel.classList.remove('hidden');
        }; 

        triggers.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-tab-trigger');
                activate(target);
            });
        });

        if (triggers.length) {
            activate(triggers[0].getAttribute('data-tab-trigger'));
        }
    });
}

// Swiper Slider Initialization
function initSlider() {
    // Check if Swiper is available
    if (typeof Swiper === 'undefined') {
        console.warn('Swiper not loaded. Make sure to include Swiper JS and CSS in your HTML.');
        return;
    }
    
    // Check if swiper container exists
    const swiperContainer = document.querySelector('.js-center-slider');
    if (!swiperContainer) {
        console.warn('Swiper container (.js-center-slider) not found. Skipping slider initialization.');
        return;
    }
    
    // Initialize Swiper (center mode)
    try {
        new Swiper(".js-center-slider", {
            slidesPerView: 1.15,
            spaceBetween: 28,
            loop: true,
            centeredSlides: true,
            grabCursor: true,
            navigation: {
                nextEl: ".js-center-next",
                prevEl: ".js-center-prev",
            },
            pagination: {
                el: ".js-center-pagination",
                clickable: true,
            },
            autoplay: {
                delay: 3200,
                disableOnInteraction: false,
            },
            breakpoints: {
                640: {
                    slidesPerView: 1.4,
                },
                768: {
                    slidesPerView: 1.7,
                },
                1024: {
                    slidesPerView: 2.25,
                },
                1280: {
                    slidesPerView: 2.6,
                },
            },
        });
        
        console.log('✅ Center-mode slider initialized successfully');
    } catch (error) {
        console.error('❌ Failed to initialize Swiper:', error);
    }
}

// Custom Feedback Slider - Infinite Center Mode (80% active, 10% left, 10% right)
function initFeedbackSlider() {
    const track = document.getElementById('feedback-slider-track');
    const prevBtn = document.getElementById('feedback-prev-btn');
    const nextBtn = document.getElementById('feedback-next-btn');

    if (!track || !prevBtn || !nextBtn) {
        console.warn('Feedback slider elements not found. Skipping initialization.');
        return;
    }

    let slides = Array.from(track.querySelectorAll('.feedback-slide'));
    
    if (slides.length === 0) {
        console.warn('No feedback slides found.');
        return;
    }

    const totalSlides = slides.length;
    let currentIndex = 0;
    let isTransitioning = false;
    let animationFrameId = null;

    // Clone slides for seamless infinite loop
    // Clone the last slide at the beginning and first slide at the end
    const firstClone = slides[0].cloneNode(true);
    const lastClone = slides[totalSlides - 1].cloneNode(true);
    firstClone.classList.add('feedback-clone');
    lastClone.classList.add('feedback-clone');
    
    track.insertBefore(lastClone, slides[0]);
    track.appendChild(firstClone);

    // Get updated slides array including clones
    slides = Array.from(track.querySelectorAll('.feedback-slide'));
    currentIndex = 1; // Start at first real slide (after cloned last slide)

    // Update navigation button states
    function updateNavButtons() {
        // In infinite loop, buttons are always active/enabled
        // But we maintain visual consistency
        prevBtn.classList.add('active');
        nextBtn.classList.add('active');
    }

    // Update slider positions and active state
    function updateSlider(skipTransition = false) {
        if (skipTransition) {
            track.style.transition = 'none';
        } else {
            track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        }

        const containerWidth = track.parentElement.offsetWidth;
        const isMobile = window.innerWidth < 1024;
        
        let activeWidth, sideWidth;
        
        if (isMobile) {
            // Mobile: show only one slide at a time (100% width)
            activeWidth = containerWidth;
            sideWidth = 0; // Hide other slides on mobile
        } else {
            // Desktop: 60% active, 20% each side
            activeWidth = containerWidth * 0.5;
            sideWidth = containerWidth * 0.4;
        }

        // Set widths, heights, and active states for all slides
        const prevIndex = currentIndex - 1;
        const nextIndex = currentIndex + 1;

        slides.forEach((slide, index) => {
            // Reset adjacency classes each time
            slide.classList.remove('feedback-prev-adjacent', 'feedback-next-adjacent');

            const card = slide.querySelector('.feedback-card');
            if (index === currentIndex) {
                // Active slide
                slide.style.width = activeWidth + 'px';
                slide.style.maxWidth = activeWidth + 'px';
                slide.style.minWidth = activeWidth + 'px';
                slide.style.height = '500px';
                slide.style.display = 'flex';
                if (card) {
                    card.classList.add('active');
                    card.classList.remove('inactive');
                    card.style.width = '100%';
                    card.style.maxWidth = '100%';
                    card.style.height = '500px';
                }
            } else {
                // Inactive slides
                if (!isMobile) {
                    // Mark the slides directly to the left and right of the active one
                    if (index === prevIndex) {
                        slide.classList.add('feedback-prev-adjacent');
                    } else if (index === nextIndex) {
                        slide.classList.add('feedback-next-adjacent');
                    }
                }

                slide.style.display = 'flex';
                if (isMobile) {
                    // On mobile, inactive slides are also full width but positioned off-screen
                    slide.style.width = containerWidth + 'px';
                    slide.style.maxWidth = containerWidth + 'px';
                    slide.style.minWidth = containerWidth + 'px';
                } else {
                    slide.style.width = sideWidth + 'px';
                    slide.style.maxWidth = sideWidth + 'px';
                    slide.style.minWidth = sideWidth + 'px';
                    slide.style.height = '300px';
                }
                if (card) {
                    card.classList.remove('active');
                    card.classList.add('inactive');
                    card.style.width = '100%';
                    card.style.maxWidth = '100%';
                    if (!isMobile) {
                        card.style.height = '300px';
                    }
                }
            }
        });

        // Calculate transform to center the active slide
        if (isMobile) {
            // Mobile: show only one slide at a time (each slide is 100% width)
            // Transform to show the current slide
            const transformX = -(currentIndex * containerWidth);
            track.style.transform = `translateX(${transformX}px)`;
        } else {
            // Desktop: center with side slides (60% active, 20% each side)
            const widthsBefore = currentIndex * sideWidth;
            const containerCenter = containerWidth / 2;
            const activeSlideCenter = widthsBefore + activeWidth / 2;
            const transformX = containerCenter - activeSlideCenter;
            track.style.transform = `translateX(${transformX}px)`;
        }

        // Update navigation button states
        updateNavButtons();
    }

    // Next slide
    function goToNext() {
        if (isTransitioning) return;
        isTransitioning = true;

        currentIndex++;
        updateSlider();

        // Seamless infinite loop: if past last real slide, jump to cloned first
        if (currentIndex >= totalSlides + 1) {
            setTimeout(() => {
                // Jump without transition for seamless loop
                track.style.transition = 'none';
                currentIndex = 1;
                updateSlider(true);
                
                // Re-enable transitions after jump for future animations
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        // track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                    });
                });
            }, 500);
        }

        setTimeout(() => {
            isTransitioning = false;
        }, 550);
    }

    // Previous slide
    function goToPrev() {
        if (isTransitioning) return;
        isTransitioning = true;

        currentIndex--;
        updateSlider();

        // Seamless infinite loop: if before first real slide, jump to cloned last
        if (currentIndex < 1) {
            setTimeout(() => {
                // Jump without transition for seamless loop
                track.style.transition = 'none';
                currentIndex = totalSlides;
                updateSlider(true);
                
                // Re-enable transitions after jump for future animations
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        // track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                    });
                });
            }, 500);
        }

        setTimeout(() => {
            isTransitioning = false;
        }, 550);
    }

    // Initialize
    track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    updateSlider(true);
    
    // Small delay to ensure DOM is ready, then enable transitions
    requestAnimationFrame(() => {
        track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    });

    // Event listeners
    nextBtn.addEventListener('click', goToNext);
    prevBtn.addEventListener('click', goToPrev);

    // Swipe functionality
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;
    const minSwipeDistance = 50; // Minimum distance in pixels to trigger swipe

    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeDistanceX = touchStartX - touchEndX;
        const swipeDistanceY = touchStartY - touchEndY;
        
        // Check if horizontal swipe is greater than vertical (to avoid triggering on scroll)
        if (Math.abs(swipeDistanceX) > Math.abs(swipeDistanceY)) {
            // Swipe left (next)
            if (swipeDistanceX > minSwipeDistance) {
                goToNext();
            }
            // Swipe right (previous)
            else if (swipeDistanceX < -minSwipeDistance) {
                goToPrev();
            }
        }
    }

    // Mouse drag support for desktop
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;

    track.addEventListener('mousedown', (e) => {
        isDragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        track.style.cursor = 'grabbing';
    });

    track.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
    });

    track.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        track.style.cursor = 'grab';
        
        const dragDistanceX = dragStartX - e.clientX;
        const dragDistanceY = dragStartY - e.clientY;
        
        // Check if horizontal drag is greater than vertical
        if (Math.abs(dragDistanceX) > Math.abs(dragDistanceY)) {
            // Drag left (next)
            if (dragDistanceX > minSwipeDistance) {
                goToNext();
            }
            // Drag right (previous)
            else if (dragDistanceX < -minSwipeDistance) {
                goToPrev();
            }
        }
    });

    track.addEventListener('mouseleave', () => {
        isDragging = false;
        track.style.cursor = 'grab';
    });

    // Set initial cursor style
    track.style.cursor = 'grab';

    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            updateSlider();
        }, 150);
    });

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
    });

    console.log('✅ Custom feedback slider initialized successfully');
}

  
// Two Cards Per Slide Carousel (Vanilla JS)
function initTwoCardCarousel() {
    const track = document.getElementById('carousel-track');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');

    if (!track || !nextBtn || !prevBtn) {
        console.warn("Carousel elements missing. Skipping initialization.");
        return;
    }

    const cards = track.children;
    const totalCards = cards.length;
    let index = 0;
    
    // Variables that will change based on screen size
    let cardsPerSlide;
    let totalSlides;

    // Set initial cursor style
    track.style.cursor = 'grab';
    track.parentElement.style.width = '100%';

    // Function to update carousel settings based on screen width
    function updateCarouselSettings() {
        // Mobile (less than 768px) = 1 card, Desktop/Tablet = 2 cards
        cardsPerSlide = window.innerWidth < 768 ? 1 : 2;
        totalSlides = Math.ceil(totalCards / cardsPerSlide);
        
        // Ensure index doesn't exceed total slides
        if (index >= totalSlides) {
            index = Math.max(0, totalSlides - 1);
        }
    }

    function updateCarousel() {
        // Update settings first
        updateCarouselSettings();
        
        // Calculate width based on container
        const containerWidth = track.parentElement.offsetWidth;
        const cardWidth = containerWidth / cardsPerSlide;
        
        // Set width for all cards
        Array.from(cards).forEach(card => {
            card.style.minWidth = cardWidth + 'px';
            card.style.width = cardWidth + 'px';
        });
        
        // Move track to show current slide
        const translateX = -(index * containerWidth);
        track.style.transform = `translateX(${translateX}px)`;
        track.style.transition = 'transform 0.5s ease-in-out';
    }

    // Navigation functions
    function goToNextSlide() {
        updateCarouselSettings();
        if (index < totalSlides - 1) {
            index++;
            updateCarousel();
        }
    }

    function goToPrevSlide() {
        updateCarouselSettings();
        if (index > 0) {
            index--;
            updateCarousel();
        }
    }

    nextBtn.addEventListener("click", goToNextSlide);
    prevBtn.addEventListener("click", goToPrevSlide);

    // Swipe functionality
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;
    const minSwipeDistance = 50;

    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeDistanceX = touchStartX - touchEndX;
        const swipeDistanceY = touchStartY - touchEndY;
        
        // Check if horizontal swipe is greater than vertical
        if (Math.abs(swipeDistanceX) > Math.abs(swipeDistanceY)) {
            // Swipe left (next)
            if (swipeDistanceX > minSwipeDistance) {
                goToNextSlide();
            }
            // Swipe right (previous)
            else if (swipeDistanceX < -minSwipeDistance) {
                goToPrevSlide();
            }
        }
    }

    // Mouse drag support for desktop
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;

    track.addEventListener('mousedown', (e) => {
        isDragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        track.style.cursor = 'grabbing';
    });

    track.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
    });

    track.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        track.style.cursor = 'grab';
        
        const dragDistanceX = dragStartX - e.clientX;
        const dragDistanceY = dragStartY - e.clientY;
        
        // Check if horizontal drag is greater than vertical
        if (Math.abs(dragDistanceX) > Math.abs(dragDistanceY)) {
            // Drag left (next)
            if (dragDistanceX > minSwipeDistance) {
                goToNextSlide();
            }
            // Drag right (previous)
            else if (dragDistanceX < -minSwipeDistance) {
                goToPrevSlide();
            }
        }
    });

    track.addEventListener('mouseleave', () => {
        isDragging = false;
        track.style.cursor = 'grab';
    });

    // Initialize on load and on resize
    window.addEventListener("load", () => {
        updateCarouselSettings();
        updateCarousel();
    });
    
    window.addEventListener("resize", () => {
        updateCarouselSettings();
        updateCarousel();
    });

    // Initial call
    updateCarouselSettings();
    updateCarousel();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTwoCardCarousel);
} else {
    initTwoCardCarousel();
}

// Counter Animation System - Professional Version
class CounterAnimationSystem {
  constructor() {
    this.initialized = false;
    this.animatedSections = new Set();
    this.observer = null;
    this.options = {
      duration: 2000,
      ease: 'easeOutQuart',
      delayBetweenCounters: 150,
      threshold: 0.3,
      rootMargin: '100px'
    };
  }

  init() {
    if (this.initialized) {
      console.warn('Counter system already initialized');
      return;
    }

    console.log('🚀 Initializing Professional Counter Animation System...');
    
    setTimeout(() => {
      this.setupIntersectionObserver();
      this.bindEvents();
      this.initialized = true;
      console.log('✅ Counter system initialized successfully');
    }, 100);
  }

  setupIntersectionObserver() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.animatedSections.has(entry.target)) {
            this.animateSection(entry.target);
          }
        });
      },
      {
        threshold: this.options.threshold,
        rootMargin: this.options.rootMargin
      }
    );

    document.querySelectorAll('.counter-section').forEach(section => {
      this.observer.observe(section);
    });
  }

  bindEvents() {
    // Desktop hover
    document.querySelectorAll('.counter-section').forEach(section => {
      section.addEventListener('mouseenter', () => {
        if (!this.animatedSections.has(section)) {
          this.animateSection(section);
        }
      });

      // Touch events for mobile
      section.addEventListener('touchstart', () => {
        if (!this.animatedSections.has(section)) {
          this.animateSection(section);
        }
      }, { passive: true });
    });

    // Mobile trigger button
    const mobileBtn = document.getElementById('mobileCounterTrigger');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        const section = mobileBtn.closest('.counter-section');
        if (section && !this.animatedSections.has(section)) {
          this.animateSection(section);
          mobileBtn.textContent = '✅ Stats Animated!';
          mobileBtn.classList.remove('animate-pulse');
          mobileBtn.classList.add('opacity-70');
        }
      });
    }

    // Desktop gradient hover
    const desktopGradient = document.querySelector('.group\\/gradient');
    if (desktopGradient) {
      desktopGradient.addEventListener('mouseenter', () => {
        const section = desktopGradient.closest('.counter-section');
        if (section && !this.animatedSections.has(section)) {
          this.animateSection(section);
        }
      });
    }
  }

  animateSection(section) {
    if (!section || this.animatedSections.has(section)) return;

    this.animatedSections.add(section);
    console.log(`🎯 Animating section: ${section.getAttribute('data-counter-section') || 'unnamed'}`);

    const counters = section.querySelectorAll('.counter');
    const totalCounters = counters.length;

    counters.forEach((counter, index) => {
      setTimeout(() => {
        this.animateSingleCounter(counter);
      }, index * this.options.delayBetweenCounters);
    });

    section.classList.add('counter-animated');
    setTimeout(() => {
      section.classList.add('counter-complete');
    }, this.options.duration + (totalCounters * this.options.delayBetweenCounters));
  }

  animateSingleCounter(counter) {
    const target = parseInt(counter.getAttribute('data-target')) || 0;
    const start = parseInt(counter.getAttribute('data-start')) || 0;
    
    if (target <= start) return;

    const duration = this.options.duration;
    const startTime = performance.now();
    const increment = target - start;

    const easeFunctions = {
      easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),
      easeInOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
      easeOutBack: (t) => {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      }
    };

    const ease = easeFunctions[this.options.ease] || easeFunctions.easeOutQuart;

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = ease(progress);
      
      const currentValue = Math.floor(start + (increment * easedProgress));
      counter.textContent = currentValue.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        counter.textContent = target.toLocaleString();
        counter.classList.add('counter-complete');
        
        const isLastCounter = !counter.nextElementSibling || 
          !counter.nextElementSibling.classList.contains('counter');
        
        if (isLastCounter) {
          this.triggerCompletionEffect(counter);
        }
      }
    };

    requestAnimationFrame(animate);
  }

  triggerCompletionEffect(counter) {
    counter.parentElement.classList.add('animate-pulse');
    setTimeout(() => {
      counter.parentElement.classList.remove('animate-pulse');
    }, 1000);
    console.log('🎉 All counters completed!');
  }

  resetSection(section) {
    if (!section) return;
    
    this.animatedSections.delete(section);
    section.classList.remove('counter-animated', 'counter-complete');
    
    section.querySelectorAll('.counter').forEach(counter => {
      counter.textContent = counter.getAttribute('data-start') || '0';
      counter.classList.remove('counter-complete');
    });

    const mobileBtn = document.getElementById('mobileCounterTrigger');
    if (mobileBtn && mobileBtn.closest('.counter-section') === section) {
      mobileBtn.textContent = '🎯 View Animated Stats';
      mobileBtn.classList.remove('opacity-70');
      mobileBtn.classList.add('animate-pulse');
    }
  }

  resetAll() {
    document.querySelectorAll('.counter-section').forEach(section => {
      this.resetSection(section);
    });
    console.log('🔄 All counters reset');
  }
}

// Initialize the counter system
function initCounterAnimation() {
  window.counterSystem = new CounterAnimationSystem();
  window.counterSystem.init();
  return window.counterSystem;
}

// Header Scroll Handler - Fixed after 10px scroll
function initHeaderScroll() {
    const header = document.getElementById('mainHeader');
    
    if (!header) {
        console.warn('Header element not found. Skipping scroll handler initialization.');
        return;
    }

    let lastScrollY = window.scrollY;
    let ticking = false;

    function updateHeader() {
        const scrollY = window.scrollY;
        
        if (scrollY > 10) {
            // Add fixed class with animations
            header.classList.add('header-fixed');
        } else {
            // Remove fixed class
            header.classList.remove('header-fixed');
        }
        
        lastScrollY = scrollY;
        ticking = false;
    }

    function onScroll() {
        if (!ticking) {
            window.requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }

    // Initial check
    updateHeader();
    
    // Listen to scroll events
    window.addEventListener('scroll', onScroll, { passive: true });
    
    console.log('✅ Header scroll handler initialized');
}

// Load components then hydrate all features
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initializing application...');
    
    try {
        await loadComponents();
        console.log('✅ Components loaded');
        
        initNavigation();
        console.log('✅ Navigation initialized');
        
        initHeaderScroll();
        console.log('✅ Header scroll handler initialized');
        
        initTabs();
        console.log('✅ Tabs initialized');
        
        initSlider();
        console.log('✅ Slider initialized');
        
        initFeedbackSlider();
        console.log('✅ Feedback slider initialized');
        
        initTwoCardCarousel();
        console.log('✅ Carousel initialized');
        
        // Initialize counter animation
        const counterSystem = initCounterAnimation();
        console.log('✅ Counter animation ready');
        
        // Auto-start for mobile
        if (window.innerWidth <= 768) {
          setTimeout(() => {
            const section = document.querySelector('.counter-section');
            if (section && !counterSystem.animatedSections.has(section)) {
              console.log('📱 Mobile auto-start triggered');
              counterSystem.animateSection(section);
            }
          }, 1500);
        }
        
        console.log('🎉 All systems ready!');
        
    } catch (error) {
        console.error('❌ Error during initialization:', error);
    }
});

// Make sure functions are available globally if needed
window.initNavigation = initNavigation;
window.initTabs = initTabs;
window.initSlider = initSlider;
window.initFeedbackSlider = initFeedbackSlider;
window.initTwoCardCarousel = initTwoCardCarousel;
window.initCounterAnimation = initCounterAnimation;
window.initHeaderScroll = initHeaderScroll;
window.resetCounters = () => window.counterSystem?.resetAll();