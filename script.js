document.addEventListener('DOMContentLoaded', () => {
    
    // Check Environment
    const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ==================================================================
       1. THEME MANAGEMENT
       ================================================================== */
    const themeBtn = document.getElementById('theme-btn');
    const htmlTag = document.documentElement;
    const currentTheme = localStorage.getItem('theme') || 'dark';
    
    htmlTag.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    themeBtn.addEventListener('click', () => {
        const theme = htmlTag.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        htmlTag.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        updateThemeIcon(theme);
    });

    function updateThemeIcon(theme) {
        themeBtn.querySelector('.magnetic-content').textContent = theme === 'dark' ? '🔅' : '🌙';
    }



    /* ==================================================================
       3. MAGNETIC EFFECT
       ================================================================== */
    if (!isTouch && !prefersReducedMotion) {
        const magnetics = document.querySelectorAll('.magnetic-wrap');
        magnetics.forEach(wrap => {
            const target = wrap.querySelector('.magnetic-content');
            if(!target) return;
            
            wrap.addEventListener('mousemove', (e) => {
                const rect = wrap.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                // Pull element slightly
                target.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
                target.style.transition = 'none';
            });

            wrap.addEventListener('mouseleave', () => {
                target.style.transform = `translate(0px, 0px)`;
                target.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            });
        });
    }

    /* ==================================================================
       4. 3D CARD TILT
       ================================================================== */
    if (!isTouch && !prefersReducedMotion) {
        const cards = document.querySelectorAll('.project-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                // Limit tilt to 10 deg max
                const rotateX = ((y - centerY) / centerY) * -10; 
                const rotateY = ((x - centerX) / centerX) * 10;
                
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
                card.style.zIndex = 10;
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
                card.style.zIndex = 1;
            });
        });
    }

    /* ==================================================================
       5. INTERSECTION OBSERVERS (Gravity Entrance & Progress bars)
       ================================================================== */
    const revealOptions = { root: null, rootMargin: '0px', threshold: 0.15 };
    
    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                
                // Animate Skill bars if applicable
                const skillBars = entry.target.querySelectorAll('.skill-bar-fill');
                skillBars.forEach(bar => {
                    setTimeout(() => {
                        bar.style.width = bar.getAttribute('data-width');
                    }, 300); // Wait for container reveal
                });
                
                // Stagger children
                if (entry.target.classList.contains('reveal-parent')) {
                    const children = entry.target.querySelectorAll('.reveal-child');
                    children.forEach((child, index) => {
                        child.style.transitionDelay = `${index * 120}ms`;
                    });
                }
                obs.unobserve(entry.target);
            }
        });
    }, revealOptions);

    document.querySelectorAll('.reveal-up, .reveal-parent').forEach(el => revealObserver.observe(el));

    /* ==================================================================
       6. ACTIVE NAV HIGHLIGHT & NAVBAR BLUR ON SCROLL
       ================================================================== */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        let current = '';
        // Navigation blur
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');

        // Active section highlight
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (window.scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    }, { passive: true });

    /* ==================================================================
       7. PARALLAX DEPTH
       ================================================================== */
    if (!prefersReducedMotion && !isTouch) {
        const parallaxElements = document.querySelectorAll('.parallax');
        window.addEventListener('scroll', () => {
            requestAnimationFrame(() => {
                const scrolled = window.scrollY;
                parallaxElements.forEach(el => {
                    const speed = el.getAttribute('data-speed') || 0.3;
                    el.style.transform = `translateY(${scrolled * speed}px)`;
                });
            });
        }, { passive: true });
    }

    /* ==================================================================
       8. PROJECT FILTERING
       ================================================================== */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.getAttribute('data-filter');
            
            projectCards.forEach((card, i) => {
                // Reset animations
                card.style.transitionDelay = '0ms';
                
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.setAttribute('data-hidden', 'false');
                    // Small re-trigger animation hack
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        card.style.transition = 'all 0.4s var(--ease-spring)';
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50 + (i * 50));
                } else {
                    card.setAttribute('data-hidden', 'true');
                }
            });
        });
    });

    /* ==================================================================
       9. TYPING ANIMATION
       ================================================================== */
    const typeText = ["Full Stack Developer", "AI Research Associate", "Creative Coder"];
    const typeEl = document.getElementById('typewriter');
    let typeIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeWriter() {
        const currentStr = typeText[typeIndex];
        if (isDeleting) {
            typeEl.textContent = currentStr.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typeEl.textContent = currentStr.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentStr.length) {
            speed = 2000; // pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            typeIndex = (typeIndex + 1) % typeText.length;
            speed = 500; // pause before typing next
        }

        setTimeout(typeWriter, speed);
    }
    if (!prefersReducedMotion) typeWriter();
    else typeEl.textContent = typeText[0];

    /* ==================================================================
       10. MOBILE HAMBURGER
       ================================================================== */
    const hamburger = document.getElementById('hamburger');
    const mobileNavLinks = document.getElementById('nav-links');
    
    hamburger.addEventListener('click', () => {
        const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
        hamburger.setAttribute('aria-expanded', !isExpanded);
        hamburger.classList.toggle('active');
        mobileNavLinks.classList.toggle('open');
    });

    // Close nav when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileNavLinks.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });

    /* ==================================================================
       11. CANVAS PARTICLES
       ================================================================== */
    if (!prefersReducedMotion) {
        const canvas = document.getElementById('hero-canvas');
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        const maxParticles = 60;

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }
        
        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.radius = Math.random() * 2;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0) this.x = width;
                if (this.x > width) this.x = 0;
                if (this.y < 0) this.y = height;
                if (this.y > height) this.y = 0;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-2').trim();
                ctx.fill();
            }
        }

        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }

        function drawParticles() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                // Connect dots
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(124, 58, 237, ${1 - dist / 120})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(drawParticles);
        }
        drawParticles();
    }
});
