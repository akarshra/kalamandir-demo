/* -------------------------------------------------------------
 * APP.JS - Kalamandir Luxury Indian Couture Landing Page
 * -------------------------------------------------------------
 * Vanilla JS logic for preloader, custom cursor, scroll reveals,
 * mobile navigation, magnetic elements, draggable horizontal carousel,
 * interactive map boutiques, and testimonials slider.
 */

document.addEventListener('DOMContentLoaded', () => {

  // Global UI elements
  const preloader = document.getElementById('preloader');
  const preloaderProgress = document.getElementById('preloader-progress');
  const preloaderPercentage = document.getElementById('preloader-percentage');
  const customCursor = document.getElementById('custom-cursor');
  const customCursorDot = document.getElementById('custom-cursor-dot');
  const header = document.getElementById('main-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  // Disable scroll during preloader
  document.body.style.overflow = 'hidden';

  /* -------------------------------------------------------------
   * 1. LUXURY PRELOADER
   * ------------------------------------------------------------- */
  let progress = 0;
  const loadingDuration = 2200; // Total preloader duration in ms
  const intervalTime = 20;
  const step = 100 / (loadingDuration / intervalTime);

  const preloaderInterval = setInterval(() => {
    // Generate organic loading increments (slow down towards 100)
    let increment = step;
    if (progress > 50 && progress < 80) increment = step * 0.6;
    if (progress > 80 && progress < 95) increment = step * 0.45;
    if (progress > 95) increment = 0.2;

    progress += increment;

    if (progress >= 100) {
      progress = 100;
      clearInterval(preloaderInterval);
      
      // Start completion transition
      setTimeout(() => {
        preloader.style.transform = 'translateY(-100%)';
        document.body.style.overflow = '';
        
        // Trigger initial hero text animations after slide out
        setTimeout(() => {
          triggerHeroAnimations();
          preloader.style.display = 'none';
        }, 800);
      }, 500);
    }

    const currentPercent = Math.floor(progress);
    preloaderPercentage.textContent = currentPercent < 10 ? '0' + currentPercent : currentPercent;
    preloaderProgress.style.width = currentPercent + '%';
  }, intervalTime);

  function triggerHeroAnimations() {
    const heroReveals = document.querySelectorAll('#hero .fade-reveal');
    heroReveals.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add('active');
      }, index * 200);
    });
  }

  /* -------------------------------------------------------------
   * 2. SMOOTH CUSTOM CURSOR
   * ------------------------------------------------------------- */
  let mouseX = 0, mouseY = 0; // Mouse raw position
  let cursorX = 0, cursorY = 0; // Ring smooth position (with inertia)
  let dotX = 0, dotY = 0; // Dot smooth position

  // Make elements visible on first movement
  let hasMoved = false;

  window.addEventListener('mousemove', (e) => {
    if (!hasMoved) {
      customCursor.style.opacity = '1';
      customCursorDot.style.opacity = '1';
      hasMoved = true;
    }
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Render loop using requestAnimationFrame for smooth inertia
  function updateCursor() {
    // Ease factor (lower = smoother/slower cursor trailing)
    const ringEase = 0.12;
    const dotEase = 0.35;

    cursorX += (mouseX - cursorX) * ringEase;
    cursorY += (mouseY - cursorY) * ringEase;
    dotX += (mouseX - dotX) * dotEase;
    dotY += (mouseY - dotY) * dotEase;

    customCursor.style.left = cursorX + 'px';
    customCursor.style.top = cursorY + 'px';
    customCursorDot.style.left = dotX + 'px';
    customCursorDot.style.top = dotY + 'px';

    requestAnimationFrame(updateCursor);
  }
  requestAnimationFrame(updateCursor);

  // High-Performance Cursor Event Delegation
  document.addEventListener('mouseover', (e) => {
    if (window.matchMedia('(hover: none)').matches) return;

    const target = e.target.closest('a, button, select, input, textarea, .hub-item, .map-marker, .carousel-viewport');
    if (target) {
      if (target.classList.contains('carousel-viewport')) {
        customCursor.classList.add('dragged');
        customCursor.classList.remove('hovered');
      } else {
        customCursor.classList.add('hovered');
        customCursor.classList.remove('dragged');
      }
    } else {
      customCursor.classList.remove('hovered', 'dragged');
    }
  });

  /* -------------------------------------------------------------
   * 3. MAGNETIC BUTTONS EFFECT
   * ------------------------------------------------------------- */
  const magneticButtons = document.querySelectorAll('.magnetic-btn');

  magneticButtons.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      // Calculate button center coordinates
      const btnCenterX = rect.left + rect.width / 2;
      const btnCenterY = rect.top + rect.height / 2;

      // Calculate distance between cursor and button center
      const deltaX = e.clientX - btnCenterX;
      const deltaY = e.clientY - btnCenterY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Max pull radius
      const pullRadius = 90;

      if (distance < pullRadius) {
        // Calculate dynamic pull force based on distance
        const force = (pullRadius - distance) / pullRadius; // 1 at center, 0 at edge
        
        // Magnitudes of movement (buttons move up to 18px, text moves up to 10px)
        const moveBtnX = deltaX * force * 0.35;
        const moveBtnY = deltaY * force * 0.35;

        // Apply visual transform to button wrapper
        btn.style.transform = `translate(${moveBtnX}px, ${moveBtnY}px)`;
        
        // Find text span element inside button and pull it slightly less
        const innerText = btn.querySelector('span');
        if (innerText) {
          const moveTextX = deltaX * force * 0.15;
          const moveTextY = deltaY * force * 0.15;
          innerText.style.transform = `translate(${moveTextX}px, ${moveTextY}px)`;
        }
      }
    });

    btn.addEventListener('mouseleave', () => {
      // Smoothly reset transformations
      btn.style.transform = 'translate(0px, 0px)';
      const innerText = btn.querySelector('span');
      if (innerText) {
        innerText.style.transform = 'translate(0px, 0px)';
      }
    });
  });

  /* -------------------------------------------------------------
   * 4. SCROLL REVEALS (Intersection Observer)
   * ------------------------------------------------------------- */
  const scrollElements = document.querySelectorAll('.scroll-reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve after reveal animation completes to optimize performance
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px' // Trigger slightly before entering fully
  });

  scrollElements.forEach(el => {
    revealObserver.observe(el);
  });

  // Stagger details inside story metrics
  const storyDetails = document.querySelectorAll('.story-details-list .detail-item');
  storyDetails.forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.8s var(--ease-custom), transform 0.8s var(--ease-custom)';
    el.style.transitionDelay = `${0.3 + index * 0.15}s`;
  });

  const storyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        storyDetails.forEach(el => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        });
        storyObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  const storyList = document.querySelector('.story-details-list');
  if (storyList) storyObserver.observe(storyList);

  /* -------------------------------------------------------------
   * 5. SCROLLING NAV & PROGRESSIVE DECORATION
   * ------------------------------------------------------------- */
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  /* -------------------------------------------------------------
   * 6. MOBILE NAVIGATION OVERLAY
   * ------------------------------------------------------------- */
  let isNavOpen = false;

  navToggle.addEventListener('click', () => {
    isNavOpen = !isNavOpen;
    if (isNavOpen) {
      header.classList.add('nav-active');
      mobileNav.classList.add('open');
      document.body.style.overflow = 'hidden'; // Lock page scroll
    } else {
      closeMobileMenu();
    }
  });

  function closeMobileMenu() {
    isNavOpen = false;
    header.classList.remove('nav-active');
    mobileNav.classList.remove('open');
    document.body.style.overflow = ''; // Unlock page scroll
  }

  // Close nav on click of link
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  /* -------------------------------------------------------------
   * 7. HORIZONTAL DRAGGABLE CAROUSEL WITH INERTIA
   * ------------------------------------------------------------- */
  const slider = document.getElementById('carousel-viewport');
  const track = document.getElementById('carousel-track');
  const scrollThumb = document.getElementById('carousel-scrollbar-thumb');

  if (slider && scrollThumb) {
    let isDown = false;
    let startX;
    let scrollLeft;
    let velocity = 0;
    let lastX = 0;
    let lastTime = 0;
    let animationFrameId;

    // Desktop Mouse Drag scroll
    slider.addEventListener('mousedown', (e) => {
      if (window.matchMedia('(hover: none)').matches) return;
      isDown = true;
      slider.classList.add('active');
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
      velocity = 0;
      lastX = e.pageX;
      lastTime = performance.now();
      cancelAnimationFrame(animationFrameId);
    });

    slider.addEventListener('mouseleave', () => {
      if (isDown) {
        isDown = false;
        slider.classList.remove('active');
        applyInertia();
      }
    });

    slider.addEventListener('mouseup', () => {
      if (isDown) {
        isDown = false;
        slider.classList.remove('active');
        applyInertia();
      }
    });

    slider.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 1.8; // Speed multiplier
      slider.scrollLeft = scrollLeft - walk;

      // Track scroll speeds for inertia
      const now = performance.now();
      const dt = now - lastTime;
      const dx = e.pageX - lastX;
      
      if (dt > 0) {
        velocity = dx / dt;
      }
      
      lastX = e.pageX;
      lastTime = now;
    });

    // Unified scroll event listener to update the scrollbar thumb
    slider.addEventListener('scroll', () => {
      updateScrollbarThumb();
    }, { passive: true });

    // Sync horizontal carousel wheel events to direct scroll
    slider.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        slider.scrollLeft += e.deltaY * 0.8;
      }
    }, { passive: false });

    // Inertia scrolling physics
    function applyInertia() {
      if (Math.abs(velocity) < 0.1) return;

      function stepPhysics() {
        slider.scrollLeft -= velocity * 16; // Simulated delta time
        velocity *= 0.94; // Friction damping factor

        if (Math.abs(velocity) > 0.05 && !isDown) {
          animationFrameId = requestAnimationFrame(stepPhysics);
        }
      }
      animationFrameId = requestAnimationFrame(stepPhysics);
    }

    // Update visual scrollbar thumb relative to track scrolling position
    function updateScrollbarThumb() {
      const scrollRange = slider.scrollWidth - slider.clientWidth;
      if (scrollRange <= 0) return;

      const scrollPercentage = slider.scrollLeft / scrollRange;
      const thumbTrackWidth = scrollThumb.parentElement.clientWidth;
      const thumbWidth = scrollThumb.clientWidth;

      // Constrain position between bounds
      const maxLeft = thumbTrackWidth - thumbWidth;
      const thumbLeft = scrollPercentage * maxLeft;
      scrollThumb.style.left = Math.max(0, Math.min(thumbLeft, maxLeft)) + 'px';
    }

    // Handle Window resizing to recalculate slider widths
    window.addEventListener('resize', () => {
      updateScrollbarThumb();
    });

    // Prev / Next manual navigation buttons click
    const prevArrow = document.getElementById('lookbook-prev');
    const nextArrow = document.getElementById('lookbook-next');

    if (prevArrow && nextArrow) {
      prevArrow.addEventListener('click', () => {
        const card = slider.querySelector('.carousel-card');
        const cardWidth = card ? card.offsetWidth + 24 : 350; // offset width + gap
        slider.scrollBy({
          left: -cardWidth,
          behavior: 'smooth'
        });
      });

      nextArrow.addEventListener('click', () => {
        const card = slider.querySelector('.carousel-card');
        const cardWidth = card ? card.offsetWidth + 24 : 350; // offset width + gap
        slider.scrollBy({
          left: cardWidth,
          behavior: 'smooth'
        });
      });
    }

    // Draggable Scrollbar Thumb Interaction
    let isDraggingThumb = false;
    let thumbStartX;
    let initialScrollLeft;

    scrollThumb.addEventListener('mousedown', (e) => {
      isDraggingThumb = true;
      thumbStartX = e.clientX;
      initialScrollLeft = slider.scrollLeft;
      document.body.classList.add('dragging-scrollbar');
      e.stopPropagation();
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDraggingThumb) return;
      const deltaX = e.clientX - thumbStartX;
      const trackWidth = scrollThumb.parentElement.clientWidth;
      const thumbWidth = scrollThumb.clientWidth;
      const maxThumbTravel = trackWidth - thumbWidth;
      
      if (maxThumbTravel <= 0) return;
      
      const scrollRatio = deltaX / maxThumbTravel;
      const maxSliderScroll = slider.scrollWidth - slider.clientWidth;
      
      slider.scrollLeft = initialScrollLeft + (scrollRatio * maxSliderScroll);
    });

    document.addEventListener('mouseup', () => {
      if (isDraggingThumb) {
        isDraggingThumb = false;
        document.body.classList.remove('dragging-scrollbar');
      }
    });

    // Touch dragging support for mobile
    scrollThumb.addEventListener('touchstart', (e) => {
      isDraggingThumb = true;
      thumbStartX = e.touches[0].clientX;
      initialScrollLeft = slider.scrollLeft;
      e.stopPropagation();
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (!isDraggingThumb) return;
      const deltaX = e.touches[0].clientX - thumbStartX;
      const trackWidth = scrollThumb.parentElement.clientWidth;
      const thumbWidth = scrollThumb.clientWidth;
      const maxThumbTravel = trackWidth - thumbWidth;
      
      if (maxThumbTravel <= 0) return;
      
      const scrollRatio = deltaX / maxThumbTravel;
      const maxSliderScroll = slider.scrollWidth - slider.clientWidth;
      
      slider.scrollLeft = initialScrollLeft + (scrollRatio * maxSliderScroll);
    }, { passive: true });

    document.addEventListener('touchend', () => {
      isDraggingThumb = false;
    });

    // Set initial thumb position
    updateScrollbarThumb();
  }

  /* -------------------------------------------------------------
   * 8. INTERACTIVE SHIPPING MAP & HUB HIGHLIGHTS
   * ------------------------------------------------------------- */
  const hubs = document.querySelectorAll('.hub-item');
  const markers = document.querySelectorAll('.map-marker');
  const mapPopup = document.getElementById('map-popup');

  const boutiqueData = {
    delhi: {
      title: "Delhi Flagship House",
      address: "Couture Mansion, Mehrauli, New Delhi",
      hours: "11:00 AM - 8:00 PM (Everyday)",
      shipping: "Flagship Fitting Suite & Full Atelier"
    },
    london: {
      title: "London Mayfair Suite",
      address: "14 Bruton Place, Mayfair, London",
      hours: "By Private Reservation Only",
      shipping: "Direct Air Courier Fitting Services"
    },
    newyork: {
      title: "New York Salon",
      address: "740 Madison Avenue, New York, NY",
      hours: "Trunk Shows & Seasonal Fittings",
      shipping: "Temperature-Controlled White Glove Courier"
    },
    dubai: {
      title: "Dubai Boutique",
      address: "Villa 12, Jumeirah 2, Beach Road, Dubai",
      hours: "10:00 AM - 10:00 PM (Daily)",
      shipping: "Middle East Priority Atelier Consultations"
    }
  };

  // Hovering markers
  markers.forEach(marker => {
    marker.addEventListener('mouseenter', (e) => {
      const boutiqueId = marker.getAttribute('data-target');
      activateBoutique(boutiqueId, marker);
    });

    marker.addEventListener('click', (e) => {
      const boutiqueId = marker.getAttribute('data-target');
      activateBoutique(boutiqueId, marker);
    });
  });

  // Hovering boutique list text items
  hubs.forEach(hub => {
    hub.addEventListener('mouseenter', () => {
      const targetBoutique = hub.getAttribute('data-map-target');
      const matchingMarker = document.getElementById(`marker-${targetBoutique}`);
      activateBoutique(targetBoutique, matchingMarker);
    });
  });

  // Activate Hub data and position floating Popup
  function activateBoutique(id, markerElement) {
    if (!markerElement || !boutiqueData[id]) return;

    // Highlight text menu items
    hubs.forEach(h => h.classList.remove('active'));
    const matchingHub = document.querySelector(`.hub-item[data-map-target="${id}"]`);
    if (matchingHub) matchingHub.classList.add('active');

    const data = boutiqueData[id];
    
    // Update Popup HTML Content
    mapPopup.innerHTML = `
      <h4 class="popup-title">${data.title}</h4>
      <p class="popup-address">${data.address}</p>
      <div class="popup-meta">
        <span><i class="fa-solid fa-clock"></i> ${data.hours}</span>
        <span><i class="fa-solid fa-plane-departure"></i> ${data.shipping}</span>
      </div>
    `;

    // Position Popup directly above marker center coordinates
    const mapContainer = markerElement.closest('.map-container');
    const containerRect = mapContainer.getBoundingClientRect();
    
    // Get marker coordinate values from SVG element attributes
    const markerDot = markerElement.querySelector('.marker-dot');
    const svgElement = markerElement.closest('svg');
    
    // Convert SVG coordinates to real client client pixels
    const svgPoint = svgElement.createSVGPoint();
    svgPoint.x = parseFloat(markerDot.getAttribute('cx'));
    svgPoint.y = parseFloat(markerDot.getAttribute('cy'));
    
    // Compute matrix transform
    const globalCoords = svgPoint.matrixTransform(svgElement.getScreenCTM());

    // Compute relative offsets
    const popupLeft = globalCoords.x - containerRect.left;
    const popupTop = globalCoords.y - containerRect.top;

    mapPopup.style.left = popupLeft + 'px';
    mapPopup.style.top = popupTop + 'px';
    mapPopup.classList.add('active');
  }

  // Close map popup on clicking outside SVG/Hub container
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.map-container') && !e.target.closest('.shipping-hubs')) {
      mapPopup.classList.remove('active');
    }
  });

  // Initialize Delhi flagship on start
  setTimeout(() => {
    const defaultMarker = document.getElementById('marker-delhi');
    if (defaultMarker) activateBoutique('delhi', defaultMarker);
  }, 3000);

  /* -------------------------------------------------------------
   * 9. TESTIMONIALS SLIDER
   * ------------------------------------------------------------- */
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.test-dots .dot');
  const prevBtn = document.getElementById('test-prev');
  const nextBtn = document.getElementById('test-next');
  const testDotsContainer = document.getElementById('test-dots');

  let currentSlide = 0;
  let slideTimer;

  function showSlide(index) {
    // Wrap index bounds
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;

    currentSlide = index;

    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));

    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');

    // Reset autoplay timer
    resetSlideTimer();
  }

  function nextSlide() {
    showSlide(currentSlide + 1);
  }

  function prevSlide() {
    showSlide(currentSlide - 1);
  }

  nextBtn.addEventListener('click', nextSlide);
  prevBtn.addEventListener('click', prevSlide);

  // Dots click events
  testDotsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('dot')) {
      const dotIndex = Array.from(dots).indexOf(e.target);
      showSlide(dotIndex);
    }
  });

  function resetSlideTimer() {
    clearInterval(slideTimer);
    slideTimer = setInterval(nextSlide, 7000); // 7 seconds slide duration
  }

  // Start testimonials loop timer
  resetSlideTimer();

  /* -------------------------------------------------------------
   * 10. LAZY LOADING IMAGES FOR CWV OPTIMIZATION
   * ------------------------------------------------------------- */
  const lazyImages = document.querySelectorAll('.lazy-img');

  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        // Image retains src but we trigger loading or transitions
        img.style.opacity = '1';
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: '100px 0px 100px 0px' // Preload slightly early before viewing
  });

  lazyImages.forEach(img => {
    img.style.opacity = '0';
    img.style.transition = 'opacity 1s var(--ease-custom)';
    imageObserver.observe(img);
  });

  // Re-observe dynamic events or added elements

  /* -------------------------------------------------------------
   * 11. THREE.JS 3D GOLDEN THREAD WAVE
   * ------------------------------------------------------------- */
  function initHero3D() {
    try {
      const canvas = document.getElementById('hero-3d-canvas');
      if (!canvas) return;

      if (typeof THREE === 'undefined') {
        console.warn('Three.js is not loaded.');
        return;
      }

      // Check for WebGL support to prevent browser-specific exceptions
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        console.warn('WebGL is not supported. Hiding 3D canvas and falling back to background image.');
        canvas.style.display = 'none';
        return;
      }

      const scene = new THREE.Scene();
      
      // Perspective Camera setup
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 250;

      // Renderer setup with alpha transparency
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // Particle wave variables
      const count = 3500;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);

      // Build the grid representation of threads
      let i = 0;
      for (let x = 0; x < 70; x++) {
        for (let y = 0; y < 50; y++) {
          positions[i] = (x - 35) * 8.5;     // X position
          positions[i + 1] = (y - 25) * 6.5; // Y position
          positions[i + 2] = 0;              // Z position
          i += 3;
        }
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      // Custom glowing radial gradient canvas texture
      function createCircleTexture() {
        const size = 16;
        const canvasTexture = document.createElement('canvas');
        canvasTexture.width = size;
        canvasTexture.height = size;
        const ctx = canvasTexture.getContext('2d');
        const grad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.35, 'rgba(176, 141, 87, 0.85)');
        grad.addColorStop(1, 'rgba(176, 141, 87, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        return new THREE.CanvasTexture(canvasTexture);
      }

      const material = new THREE.PointsMaterial({
        size: 5.5,
        sizeAttenuation: true,
        map: createCircleTexture(),
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      const particleSystem = new THREE.Points(geometry, material);
      scene.add(particleSystem);

      const clock = new THREE.Clock();
      let targetMouseX = 0;
      let targetMouseY = 0;
      let currentMouseX = 0;
      let currentMouseY = 0;

      // Track mouse coordinates for interactive displacement
      window.addEventListener('mousemove', (e) => {
        targetMouseX = (e.clientX - window.innerWidth / 2) * 0.08;
        targetMouseY = (e.clientY - window.innerHeight / 2) * 0.08;
      });

      // Resize handler
      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      // Animation Tick Loop
      function animate() {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();
        const pos = particleSystem.geometry.attributes.position.array;

        // Mouse position easing
        currentMouseX += (targetMouseX - currentMouseX) * 0.05;
        currentMouseY += (targetMouseY - currentMouseY) * 0.05;

        let idx = 0;
        for (let x = 0; x < 70; x++) {
          for (let y = 0; y < 50; y++) {
            // Double sine wave propagation to simulate fluid woven threads
            let baseZ = Math.sin(x * 0.16 + elapsedTime * 0.9) * 16 +
                        Math.cos(y * 0.13 + elapsedTime * 1.1) * 16;

            // Mouse proximity displacement force
            const posX = pos[idx];
            const posY = pos[idx + 1];
            const dx = posX - currentMouseX * 3.5;
            const dy = posY + currentMouseY * 3.5;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 160) {
              const force = (1 - dist / 160) * 15;
              baseZ += Math.sin(dist * 0.06 - elapsedTime * 3.5) * force;
            }

            pos[idx + 2] = baseZ;
            idx += 3;
          }
        }

        particleSystem.geometry.attributes.position.needsUpdate = true;

        // Rotate points slowly based on time and mouse coordinates
        particleSystem.rotation.y = elapsedTime * 0.015 + currentMouseX * 0.0015;
        particleSystem.rotation.x = currentMouseY * 0.0015;

        // Scroll Fade & Parallax
        const scrollY = window.scrollY;
        const heroHeight = window.innerHeight;
        if (scrollY < heroHeight) {
          particleSystem.position.y = -scrollY * 0.22;
          material.opacity = (1 - scrollY / heroHeight) * 0.85;
        }

        renderer.render(scene, camera);
      }

      animate();
    } catch (e) {
      console.warn("Failed to initialize Three.js 3D WebGL wave:", e);
      const canvas = document.getElementById('hero-3d-canvas');
      if (canvas) canvas.style.display = 'none';
    }
  }

  /* -------------------------------------------------------------
   * 12. 3D CARD HOVER TILT EFFECTS
   * ------------------------------------------------------------- */
  function init3DCardTilt() {
    // Disable hover tilts on touch devices to save mobile battery and memory
    if (window.matchMedia('(hover: none)').matches) return;

    const cards = document.querySelectorAll('.grid-card, .carousel-card');
    
    cards.forEach(card => {
      const imgWrap = card.querySelector('.card-img-wrap, .carousel-img-wrap');
      if (!imgWrap) return;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        
        // Normalize mouse positions
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        
        const maxTilt = 8; // Elegant subtle tilt
        const tiltX = -y * maxTilt;
        const tiltY = x * maxTilt;
        
        // Apply rotation and Z displacement to the image wrapper
        imgWrap.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(25px) scale(1.03)`;
        
        // Lift child text elements if present for depth (card-info)
        const cardInfo = card.querySelector('.card-info');
        if (cardInfo) {
          cardInfo.style.transform = `translateZ(40px)`;
        }
      });
      
      card.addEventListener('mouseleave', () => {
        // Reset transforms smoothly
        imgWrap.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)`;
        const cardInfo = card.querySelector('.card-info');
        if (cardInfo) {
          cardInfo.style.transform = `translateZ(0px)`;
        }
      });
    });
  }

  /* -------------------------------------------------------------
   * 13. 3D ELASTIC DRAG CAROUSEL PHYSICS (HIGH PERFORMANCE)
   * ------------------------------------------------------------- */
  function init3DDragCarousel() {
    const viewport = document.getElementById('carousel-viewport');
    if (!viewport) return;

    const cards = viewport.querySelectorAll('.carousel-card');
    if (cards.length === 0) return;

    let lastScrollLeft = viewport.scrollLeft;
    let isAnimating = false;
    
    function tickCarousel3D() {
      const currentScroll = viewport.scrollLeft;
      const diff = currentScroll - lastScrollLeft;
      lastScrollLeft = currentScroll;

      // Map scroll speed to rotation angle (limit between -8 and 8 degrees)
      const targetRot = Math.min(Math.max(diff * 0.1, -8), 8);
      let stillAnimating = false;
      
      cards.forEach(card => {
        let currentRot = parseFloat(card.dataset.rotY) || 0;
        
        // Interpolate smoothly towards the target velocity-based tilt
        const delta = targetRot - currentRot;
        if (Math.abs(delta) > 0.01 || Math.abs(currentRot) > 0.01) {
          currentRot += delta * 0.08;
          card.dataset.rotY = currentRot;
          card.style.transform = `perspective(1000px) rotateY(${currentRot}deg)`;
          stillAnimating = true;
        } else if (currentRot !== 0) {
          card.dataset.rotY = 0;
          card.style.transform = 'perspective(1000px) rotateY(0deg)';
        }
      });

      // Keep running if there's ongoing scroll velocity or cards haven't settled to 0
      if (stillAnimating || Math.abs(diff) > 0.1) {
        requestAnimationFrame(tickCarousel3D);
      } else {
        isAnimating = false;
      }
    }
    
    // Only run the frame ticker when scrolling or dragging occurs
    viewport.addEventListener('scroll', () => {
      if (!isAnimating) {
        isAnimating = true;
        lastScrollLeft = viewport.scrollLeft;
        requestAnimationFrame(tickCarousel3D);
      }
    }, { passive: true });
  }

  /* -------------------------------------------------------------
   * 14. INTERACTIVE LUXURY ATELIER ASSISTANT (CHATBOT)
   * ------------------------------------------------------------- */
  function initCoutureChatbot() {
    const toggleBtn = document.getElementById('chatbot-toggle-btn');
    const closeBtn = document.getElementById('chatbot-close-btn');
    const windowEl = document.getElementById('chatbot-window');
    const messagesContainer = document.getElementById('chatbot-messages');
    const inputField = document.getElementById('chatbot-input-field');
    const sendBtn = document.getElementById('chatbot-send-btn');

    if (!toggleBtn || !closeBtn || !windowEl || !messagesContainer || !inputField || !sendBtn) return;

    let hasOpenedBefore = false;

    // Toggle Chat Window
    toggleBtn.addEventListener('click', () => {
      windowEl.classList.toggle('active');
      if (windowEl.classList.contains('active')) {
        inputField.focus();
        if (!hasOpenedBefore) {
          triggerGreeting();
          hasOpenedBefore = true;
        }
      }
    });

    closeBtn.addEventListener('click', () => {
      windowEl.classList.remove('active');
    });

    // Close on click outside window
    document.addEventListener('click', (e) => {
      if (windowEl.classList.contains('active') && 
          !windowEl.contains(e.target) && 
          !toggleBtn.contains(e.target)) {
        windowEl.classList.remove('active');
      }
    });

    // Trigger elegant welcome greeting
    function triggerGreeting() {
      addMessage("Welcome to the Kalamandir Atelier. I am your personal styling assistant. How may I guide your couture journey today?", "assistant");
      
      // Staggered show of quick options
      setTimeout(() => {
        showQuickOptions();
      }, 600);
    }

    // Add message bubble to container
    function addMessage(text, sender) {
      const msg = document.createElement('div');
      msg.classList.add('chat-message', sender);
      msg.innerHTML = text;
      messagesContainer.appendChild(msg);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
      return msg;
    }

    // Show Typing Indicator
    function showTypingIndicator() {
      const indicator = document.createElement('div');
      indicator.classList.add('chat-message', 'assistant', 'typing');
      indicator.innerHTML = `
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      `;
      messagesContainer.appendChild(indicator);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
      return indicator;
    }

    // Quick-select chips options
    function showQuickOptions() {
      const optionsContainer = document.createElement('div');
      optionsContainer.classList.add('chat-options');
      
      const chips = [
        { label: "Bridal Edit", text: "View Bridal Edit" },
        { label: "Book Consultation", text: "Book Video Call" },
        { label: "Shipping Hubs", text: "Shipping Hubs" }
      ];

      chips.forEach(chip => {
        const button = document.createElement('button');
        button.classList.add('chat-option-chip');
        button.innerText = chip.label;
        button.addEventListener('click', () => {
          optionsContainer.remove(); // Clean up chips on select
          handleUserSubmit(chip.text);
        });
        optionsContainer.appendChild(button);
      });

      messagesContainer.appendChild(optionsContainer);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Process user input and yield typing indicators & reply
    function handleUserSubmit(text) {
      if (!text.trim()) return;
      
      // 1. Add user bubble
      addMessage(text, "user");
      
      // 2. Clear input
      inputField.value = "";
      
      // 3. Show typing indicator
      const typingIndicator = showTypingIndicator();
      
      // 4. Generate response after brief delay
      setTimeout(() => {
        typingIndicator.remove();
        generateReply(text);
      }, 1000);
    }

    // Conversation response matrix
    function generateReply(query) {
      const lower = query.toLowerCase();
      let reply = "";
      let showChipsAfter = false;

      if (lower.includes('bridal') || lower.includes('collection') || lower.includes('seasonal') || lower.includes('edit')) {
        reply = "Our Autumn-Winter Bridal Edit features handmade <em>Zardozi Red Lehengas</em>, pure silk <em>Banarasis</em>, and structured architectural silhouettes. You can explore the full gallery in our 'The Seasonal Edit' section above.";
      } else if (lower.includes('book') || lower.includes('consultation') || lower.includes('call') || lower.includes('video') || lower.includes('appointment')) {
        reply = "To book a private Live Video Consultation with our head designers, please fill out the 'Bespoke Atelier Consultation' booking form above, or write your preferred date/time here and our concierge team will follow up.";
      } else if (lower.includes('shipping') || lower.includes('hub') || lower.includes('delivery') || lower.includes('boutique') || lower.includes('location')) {
        reply = "We offer worldwide temperature-controlled courier shipping. Our flagship heritage hubs are located in New Delhi, London, and New York. Deliveries within India take 5-7 days; international deliveries take 10-14 days.";
      } else {
        reply = "Thank you for your message. A personal stylist has been paged to join this line shortly. To schedule a direct live styling session, you may also complete our Atelier booking form.";
        showChipsAfter = true;
      }

      addMessage(reply, "assistant");

      if (showChipsAfter) {
        setTimeout(() => {
          showQuickOptions();
        }, 500);
      }
    }

    // Input submission listeners
    sendBtn.addEventListener('click', () => {
      handleUserSubmit(inputField.value);
    });

    inputField.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleUserSubmit(inputField.value);
      }
    });
  }

  /* -------------------------------------------------------------
   * 15. HERITAGE AUDIO GUIDE (PLAYLIST SUITE)
   * ------------------------------------------------------------- */
  function initHeritageAudio() {
    const playBtn = document.getElementById('audio-play-btn');
    const prevBtn = document.getElementById('audio-prev-track');
    const nextBtn = document.getElementById('audio-next-track');
    const titleEl = document.getElementById('audio-current-title');
    const artistEl = document.getElementById('audio-current-artist');
    const visualizer = document.getElementById('audio-visualizer');
    
    if (!playBtn || !prevBtn || !nextBtn || !titleEl || !artistEl || !visualizer) return;

    // Themed luxury heritage tracks
    const playlist = [
      {
        title: "Sound of the Looms",
        artist: "Santoor & Ambient Flute Session",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
      },
      {
        title: "Monsoon Shehnai",
        artist: "Traditional North Indian Theme",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
      },
      {
        title: "Sitar & Tabla Lounge",
        artist: "Heritage Instrumental Suite",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
      }
    ];

    let currentTrackIndex = 0;
    let isPlaying = false;
    let audio = new Audio(playlist[currentTrackIndex].url);
    audio.loop = true;
    audio.volume = 0.35;

    // Load and play selected track index
    function loadTrack(index) {
      const wasPlaying = isPlaying;
      if (isPlaying) {
        audio.pause();
      }
      
      currentTrackIndex = index;
      audio = new Audio(playlist[currentTrackIndex].url);
      audio.loop = true;
      audio.volume = 0.35;
      
      // Update UI texts
      titleEl.textContent = playlist[currentTrackIndex].title;
      artistEl.textContent = playlist[currentTrackIndex].artist;

      if (wasPlaying) {
        audio.play().then(() => {
          visualizer.classList.add('playing');
        }).catch(err => console.error("Audio switch play error:", err));
      }
    }

    playBtn.addEventListener('click', () => {
      if (!isPlaying) {
        audio.play().then(() => {
          isPlaying = true;
          playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
          visualizer.classList.add('playing');
        }).catch(err => {
          console.error("Audio playback error:", err);
        });
      } else {
        audio.pause();
        isPlaying = false;
        playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
        visualizer.classList.remove('playing');
      }
    });

    prevBtn.addEventListener('click', () => {
      let prevIndex = currentTrackIndex - 1;
      if (prevIndex < 0) prevIndex = playlist.length - 1;
      loadTrack(prevIndex);
    });

    nextBtn.addEventListener('click', () => {
      let nextIndex = currentTrackIndex + 1;
      if (nextIndex >= playlist.length) nextIndex = 0;
      loadTrack(nextIndex);
    });
  }

  /* -------------------------------------------------------------
   * 16. ATELIER OUTFIT BUILDER
   * ------------------------------------------------------------- */
  function initOutfitBuilder() {
    const swatches = document.querySelectorAll('.swatch-btn');
    
    swatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        const parent = swatch.parentElement;
        const targetLayerId = parent.getAttribute('data-target'); // 'lehenga', 'blouse', 'dupatta'
        const color = swatch.getAttribute('data-color');
        const name = swatch.getAttribute('data-name');
        
        // 1. Remove active class from sibling swatches
        parent.querySelectorAll('.swatch-btn').forEach(btn => btn.classList.remove('active'));
        
        // 2. Add active class to clicked swatch
        swatch.classList.add('active');
        
        // 3. Update mannequin SVG path fill color
        const path = document.getElementById(`layer-${targetLayerId}`);
        if (path) {
          path.setAttribute('fill', color);
        }
        
        // 4. Update group title swatch text
        const textLabel = document.getElementById(`txt-${targetLayerId}`);
        if (textLabel) {
          textLabel.textContent = name;
        }
      });
    });
  }

  /* -------------------------------------------------------------
   * 17. MULTI-STEP CONSULTATION QUESTIONNAIRE
   * ------------------------------------------------------------- */
  function initCoutureQuestionnaire() {
    const form = document.getElementById('consultation-form');
    if (!form) return;

    const steps = form.querySelectorAll('.questionnaire-step');
    const progressBar = document.getElementById('questionnaire-progress');
    const nextButtons = form.querySelectorAll('.step-next-btn');
    const prevButtons = form.querySelectorAll('.step-prev-btn');

    let currentStep = 1;
    const totalSteps = steps.length; // 5 steps

    // 1. Swatch Card selection clicks for Step 1 and Step 2
    steps.forEach(step => {
      const options = step.querySelectorAll('.form-card-option');
      options.forEach(opt => {
        opt.addEventListener('click', () => {
          options.forEach(o => o.classList.remove('active'));
          opt.classList.add('active');

          const val = opt.getAttribute('data-value');
          // Find hidden input inside this step and update it
          const hiddenInput = step.querySelector('input[type="hidden"]');
          if (hiddenInput) {
            hiddenInput.value = val;
          }
        });
      });
    });

    // 2. Next Button Clicks
    nextButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Validate inputs in the current step before proceeding
        const activeStepEl = form.querySelector(`.questionnaire-step[data-step="${currentStep}"]`);
        const inputs = activeStepEl.querySelectorAll('input[required], select[required], textarea[required]');
        
        let isValid = true;
        inputs.forEach(input => {
          if (!input.value.trim()) {
            input.reportValidity();
            isValid = false;
          }
        });

        if (!isValid) return;

        if (currentStep < totalSteps) {
          currentStep++;
          updateSteps();
        }
      });
    });

    // 3. Prev Button Clicks
    prevButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (currentStep > 1) {
          currentStep--;
          updateSteps();
        }
      });
    });

    // 4. Update Step UI and Progress Bar
    function updateSteps() {
      // Toggle active step class
      steps.forEach(step => {
        const stepNum = parseInt(step.getAttribute('data-step'));
        if (stepNum === currentStep) {
          step.classList.add('active');
        } else {
          step.classList.remove('active');
        }
      });

      // Update progress bar fill width percentage
      const percent = (currentStep / totalSteps) * 100;
      if (progressBar) {
        progressBar.style.width = percent + '%';
      }

      // If we reach Step 5 (Summary), compile profile data
      if (currentStep === 5) {
        compileProfileSummary();
      }
    }

    // 5. Compile Selection Data into Final Summary
    function compileProfileSummary() {
      const segmentType = document.getElementById('consultation-type').value;
      const palette = document.getElementById('color-palette').value;
      const methodSelect = document.getElementById('consultation-method');
      const methodLabel = methodSelect.options[methodSelect.selectedIndex].text;
      const embroiderySelect = document.getElementById('embroidery-detail');
      const embroideryLabel = embroiderySelect.options[embroiderySelect.selectedIndex].text;
      const name = document.getElementById('user-name').value || "Client Liaison";

      // Map segments to readable text
      const segmentMap = {
        bridal: "Bridal Lehenga Couture",
        saree: "Heritage Banarasi Saree",
        contemporary: "Contemporary Indo-Western",
        general: "Seasonal Portfolio Preview"
      };

      document.getElementById('summary-type').textContent = segmentMap[segmentType] || segmentType;
      document.getElementById('summary-palette').textContent = palette;
      document.getElementById('summary-method').textContent = methodLabel;
      document.getElementById('summary-embroidery').textContent = embroideryLabel;
      document.getElementById('summary-name').textContent = name;
    }
  }

  /* -------------------------------------------------------------
   * 18. INTERACTIVE CRAFT MAGNIFYING LOUPE
   * ------------------------------------------------------------- */
  function initMagnifyingLoupe() {
    const containers = document.querySelectorAll('.loupe-container');
    
    containers.forEach(container => {
      const glass = container.querySelector('.magnifying-glass');
      const img = container.querySelector('.loupe-target');
      
      if (!glass || !img) return;
      
      // Update background details helper
      function syncSize() {
        glass.style.backgroundImage = `url('${img.src}')`;
        glass.style.backgroundSize = `${img.width * 2}px ${img.height * 2}px`;
      }

      // Pre-set background image on lens
      if (img.complete) {
        syncSize();
      } else {
        img.addEventListener('load', syncSize);
      }
      
      // Handle screen resizing
      window.addEventListener('resize', syncSize);
      
      container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        
        // Calculate page coordinates relative to container
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Position glass
        glass.style.left = x + 'px';
        glass.style.top = y + 'px';
        
        // Offset background position to align magnifying display
        // Since backgroundSize is 2x, backgroundPosition shifts by 2x coordinates
        const bgX = (x / rect.width) * 100;
        const bgY = (y / rect.height) * 100;
        
        glass.style.backgroundPosition = `${bgX}% ${bgY}%`;
      });
      
      // Touch support for mobile dragging
      container.addEventListener('touchmove', (e) => {
        const rect = container.getBoundingClientRect();
        const touch = e.touches[0];
        
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        // Constrain coordinates within bounds on touch
        if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
          glass.style.opacity = '0';
          return;
        }
        
        glass.style.opacity = '1';
        glass.style.left = x + 'px';
        glass.style.top = y + 'px';
        
        const bgX = (x / rect.width) * 100;
        const bgY = (y / rect.height) * 100;
        
        glass.style.backgroundPosition = `${bgX}% ${bgY}%`;
      }, { passive: true });
      
      container.addEventListener('touchend', () => {
        glass.style.opacity = '0';
      });
    });
  }

  /* -------------------------------------------------------------
   * 19. STITCH-BY-STITCH SCROLL REVEAL
   * ------------------------------------------------------------- */
  function initStitchScrollReveal() {
    const section = document.getElementById('heritage');
    const path = document.getElementById('stitch-path-left');
    
    if (!section || !path) return;

    // Get the actual length of the SVG path
    const pathLength = path.getTotalLength();
    
    // Set initial dasharray and offset to pathLength so it's fully drawn-out/invisible
    path.style.strokeDasharray = pathLength;
    path.style.strokeDashoffset = pathLength;

    // Scroll listener
    window.addEventListener('scroll', () => {
      const rect = section.getBoundingClientRect();
      const viewHeight = window.innerHeight;
      
      // Calculate how much of the section has entered the screen
      // 0 when section enters from the bottom, 1 when section goes off at the top
      const enterThreshold = viewHeight;
      const exitThreshold = -rect.height;
      
      // Compute scroll completion fraction
      const totalDist = enterThreshold - exitThreshold;
      const currentDist = rect.top - exitThreshold;
      
      const scrollPercent = 1 - (currentDist / totalDist);
      const boundedPercent = Math.max(0, Math.min(1, scrollPercent));
      
      // Map scroll progress to strokeDashoffset
      // As user scrolls down, offset goes to 0 (drawing the line)
      path.style.strokeDashoffset = pathLength - (boundedPercent * pathLength);
    }, { passive: true });
  }

  /* -------------------------------------------------------------
   * 20. FABRIC COMPARISON SLIDER DRAG INTERACTION
   * ------------------------------------------------------------- */
  function initFabricComparisonSlider() {
    const slider = document.getElementById('fabric-comparison-slider');
    const foreground = document.getElementById('comparison-foreground');
    const handle = document.getElementById('comparison-handle');
    
    if (!slider || !foreground || !handle) return;

    let isDragging = false;

    function moveSlider(clientX) {
      const rect = slider.getBoundingClientRect();
      const offsetX = clientX - rect.left;
      
      // Calculate split percentage bounded between 0% and 100%
      const percentage = (offsetX / rect.width) * 100;
      const boundedPercentage = Math.max(0, Math.min(100, percentage));
      
      // Remove transitions during drag to ensure instant follow response
      foreground.style.transition = 'none';
      handle.style.transition = 'none';
      
      // Update foreground width and handle left offset positions
      foreground.style.width = boundedPercentage + '%';
      handle.style.left = boundedPercentage + '%';
    }

    // Desktop Mouse events
    slider.addEventListener('mousedown', (e) => {
      isDragging = true;
      moveSlider(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      moveSlider(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      
      // Re-enable smooth transition defaults
      foreground.style.transition = 'width 0.1s ease-out';
      handle.style.transition = 'left 0.1s ease-out';
    });

    // Touch events for mobile dragging
    slider.addEventListener('touchstart', (e) => {
      isDragging = true;
      moveSlider(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      moveSlider(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
      
      foreground.style.transition = 'width 0.1s ease-out';
      handle.style.transition = 'left 0.1s ease-out';
    });
  }

  // Initialize Luxury Features
  initHero3D();
  init3DCardTilt();
  init3DDragCarousel();
  initCoutureChatbot();
  initHeritageAudio();
  initOutfitBuilder();
  initCoutureQuestionnaire();
  initMagnifyingLoupe();
  initStitchScrollReveal();
  initFabricComparisonSlider();

});

