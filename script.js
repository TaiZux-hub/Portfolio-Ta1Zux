            feather.replace();

            /* --- THEME TOGGLE LOGIC --- */
            function toggleTheme() {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                
                // Update Icon
                const icon = newTheme === 'light' ? 'sun' : 'moon';
                document.getElementById('theme-icon').innerHTML = feather.icons[icon].toSvg();
                
                // Update Canvas Particles Color
                updateParticleColor(newTheme);
            }

            // Check Saved Theme
            const savedTheme = localStorage.getItem('theme') || 'dark';
            document.documentElement.setAttribute('data-theme', savedTheme);
            const initialIcon = savedTheme === 'light' ? 'sun' : 'moon';
            document.getElementById('theme-icon').innerHTML = feather.icons[initialIcon].toSvg();

            /* --- 1. SLIDE (SMOOTH SCROLL) LOGIC --- */
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    const targetSection = document.querySelector(targetId);
                    
                    if (targetSection) {
                        // Update Active State
                        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
                        this.classList.add('active');

                        // Custom Easing Scroll
                        const targetPosition = targetSection.getBoundingClientRect().top + window.scrollY;
                        const startPosition = window.scrollY;
                        const distance = targetPosition - startPosition;
                        const duration = 1200; // 1.2 seconds for "slide" feel
                        let start = null;

                        function animation(currentTime) {
                            if (start === null) start = currentTime;
                            const timeElapsed = currentTime - start;
                            
                            // Easing function: easeInOutCubic
                            const ease = (t) => t < .5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
                            
                            const run = ease(timeElapsed / duration) * distance + startPosition;
                            window.scrollTo(0, run);

                            if (timeElapsed < duration) requestAnimationFrame(animation);
                        }
                        requestAnimationFrame(animation);
                    }
                });
            });

            /* --- 2. SCROLL REVEAL OBSERVER --- */
            const observerOptions = { threshold: 0.15 };
            const scrollObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if(entry.isIntersecting) {
                        entry.target.classList.add('scroll-shown');
                        observer.unobserve(entry.target);
                    }
                })
            }, observerOptions);
            document.querySelectorAll('.scroll-hidden').forEach(el => scrollObserver.observe(el));

            /* --- 3. SKILL BARS HOVER EFFECT & COUNTER --- */
            const skillBars = document.querySelectorAll('.skill-bar-wrapper');
            
            skillBars.forEach(bar => {
                bar.addEventListener('mouseenter', () => {
                    const counter = bar.querySelector('.counter');
                    const target = +counter.getAttribute('data-target');
                    let current = 0;
                    
                    const interval = setInterval(() => {
                        if (current < target) {
                            current++;
                            counter.innerText = current + "%";
                        } else {
                            clearInterval(interval);
                        }
                    }, 10);
                });
                
                bar.addEventListener('mouseleave', () => {
                    const counter = bar.querySelector('.counter');
                    counter.innerText = "0%";
                });
            });

            /* --- 4. TYPEWRITER EFFECT --- */
            const textToType = 'Chào, mình là <strong style="color:var(--text-main)">Tài Vũ</strong>. Mình không chỉ viết code, mình tạo ra những trải nghiệm kỹ thuật số sống động, tối ưu và đầy cảm hứng.';
            const typeContainer = document.getElementById('typewriter-text');
            let typeIndex = 0;
            function typeWriter() {
                if (typeIndex < textToType.length) {
                    if (textToType.charAt(typeIndex) === '<') {
                        let tagEnd = textToType.indexOf('>', typeIndex);
                        typeContainer.innerHTML += textToType.substring(typeIndex, tagEnd + 1);
                        typeIndex = tagEnd + 1;
                    } else {
                        typeContainer.innerHTML += textToType.charAt(typeIndex);
                        typeIndex++;
                    }
                    setTimeout(typeWriter, 30);
                }
            }
            setTimeout(typeWriter, 1500);

            /* --- 5. CANVAS PHYSICS (UPDATED FOR THEME) --- */
            const canvas = document.getElementById('bgCanvas'); const ctx = canvas.getContext('2d');
            let width, height, particles = [], mouse = { x: null, y: null };
            const particleConfig = { count: 80, dist: 150, mouseDist: 200 };
            const resize = () => { width = canvas.width = window.innerWidth; height = canvas.height = window.innerHeight; };
            window.addEventListener('resize', resize); resize();
            
            let pColor = 'rgba(255,255,255,0.4)'; // Default dark mode color

            function updateParticleColor(theme) {
                pColor = theme === 'light' ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.4)';
            }
            // Initialize color based on saved theme
            updateParticleColor(savedTheme);

            class Particle {
                constructor() { this.x = Math.random() * width; this.y = Math.random() * height; this.vx = (Math.random() - 0.5) * 1; this.vy = (Math.random() - 0.5) * 1; this.size = Math.random() * 2; }
                update() {
                    this.x += this.vx; this.y += this.vy;
                    if (mouse.x != null) {
                        let dx = mouse.x - this.x; let dy = mouse.y - this.y; let distance = Math.sqrt(dx * dx + dy * dy);
                        if (distance < particleConfig.mouseDist) { const force = (particleConfig.mouseDist - distance) / particleConfig.mouseDist; this.x -= (dx / distance) * force * 3; this.y -= (dy / distance) * force * 3; }
                    }
                    if (this.x > width || this.x < 0) this.vx = -this.vx; if (this.y > height || this.y < 0) this.vy = -this.vy;
                }
                draw() { ctx.fillStyle = pColor; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); }
            }
            const init = () => { particles = []; for (let i = 0; i < particleConfig.count; i++) particles.push(new Particle()); }; init();
            const animate = () => {
                ctx.clearRect(0, 0, width, height);
                particles.forEach((p, i) => {
                    p.update(); p.draw();
                    for (let j = i; j < particles.length; j++) {
                        let dx = p.x - particles[j].x; let dy = p.y - particles[j].y; let d = Math.sqrt(dx*dx + dy*dy);
                        if (d < particleConfig.dist) { ctx.beginPath(); ctx.strokeStyle = pColor.replace('0.4', '0.1').replace('0.15', '0.05'); ctx.moveTo(p.x, p.y); ctx.lineTo(particles[j].x, particles[j].y); ctx.stroke(); }
                    }
                }); requestAnimationFrame(animate);
            }; animate();
            window.addEventListener('mousemove', e => { mouse.x = e.x; mouse.y = e.y; }); window.addEventListener('mouseout', () => { mouse.x = undefined; mouse.y = undefined; });

            /* --- 6. MAGNETIC CURSOR --- */
            const dot = document.querySelector('.cursor-dot'); const circle = document.querySelector('.cursor-circle');
            let cursorX = 0, cursorY = 0, outlineX = 0, outlineY = 0;
            document.addEventListener('mousemove', e => { cursorX = e.clientX; cursorY = e.clientY; });
            const animateCursor = () => {
                outlineX += (cursorX - outlineX) * 0.15; outlineY += (cursorY - outlineY) * 0.15;
                dot.style.transform = `translate(${cursorX - 4}px, ${cursorY - 4}px)`; circle.style.transform = `translate(${outlineX - 20}px, ${outlineY - 20}px)`;
                requestAnimationFrame(animateCursor);
            }; animateCursor();
            document.querySelectorAll('.hover-trigger').forEach(el => {
                el.addEventListener('mouseenter', () => { circle.classList.add('active'); dot.style.opacity = '0'; });
                el.addEventListener('mouseleave', () => { circle.classList.remove('active'); dot.style.opacity = '1'; el.style.transform = `translate(0px, 0px)`; });
                el.addEventListener('mousemove', (e) => {
                    if(el.classList.contains('nav-link') || el.classList.contains('btn-big') || el.classList.contains('bento-card') || el.classList.contains('project-item') || el.classList.contains('social-link') || el.classList.contains('timeline-content') || el.classList.contains('skill-bar-wrapper') || el.classList.contains('hobby-tag')) {
                        const rect = el.getBoundingClientRect(); const x = e.clientX - rect.left - rect.width / 2; const y = e.clientY - rect.top - rect.height / 2;
                        el.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
                    }
                });
            });