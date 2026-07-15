/**
 * bolly Landing Page Application Code
 * Handles UI interactions, cart state, customizer panel events, FAQ, reviews, and scroll triggers.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // 1. Initialize 3D Bottle Viewers
    // ----------------------------------------------------
    let heroBottleViewer = null;
    let customizerBottleViewer = null;

    try {
        // Hero bottle viewer (Spins slowly on idle, floats, responsive scale)
        heroBottleViewer = new BottleViewer('bottle3dCanvasContainer', {
            initialColor: '#7452e2',
            initialLabelText: 'BOLLY',
            initialHairType: 'Clarify',
            capColor: '#151515',
            capRoughness: 0.8,
            capMetalness: 0.1,
            autoRotate: true,
            floating: true,
            scale: 1.1,
            initRotateX: -0.05,
            initRotateY: 0.4
        });

        // Customizer studio bottle viewer (No auto-spin, starts facing forward)
        customizerBottleViewer = new BottleViewer('customizerCanvasTarget', {
            initialColor: '#7452e2',
            initialLabelText: 'BOLLY',
            initialHairType: 'Clarify',
            capColor: '#151515',
            capRoughness: 0.8,
            capMetalness: 0.1,
            autoRotate: false,
            floating: false,
            scale: 1.25,
            initRotateX: 0.0,
            initRotateY: 0.0
        });

        // Force a scroll refresh to make sure FAQ and all other triggered sections calculate correct positions
        setTimeout(() => {
            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
            }
        }, 1500);
    } catch (err) {
        console.error('Three.js Initialization failed: ', err);
    }

    // ----------------------------------------------------
    // 2. Global State - Customization & Cart
    // ----------------------------------------------------
    const currentCustomization = {
        hairType: 'Clarify',
        colorHex: '#7452e2',
        colorName: 'Bolly Purple',
        capType: 'matte-black',
        capColor: '#151515',
        capRoughness: 0.8,
        capMetalness: 0.1,
        labelText: 'BOLLY',
        price: 2499.00 // Rupee localized price
    };

    let cartItems = [];

    // ----------------------------------------------------
    // 3. Formula Customizer Controls
    // ----------------------------------------------------
    const hairTypeButtons = document.querySelectorAll('.custom-option-btn');
    const colorOptionButtons = document.querySelectorAll('.color-option-btn');
    const capOptionButtons = document.querySelectorAll('.cap-option-btn');
    const customLabelInput = document.getElementById('customLabelInput');
    const colorNameDisplay = document.getElementById('colorNameDisplay');

    // 3.1 Hair Type selection
    hairTypeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            hairTypeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const type = btn.getAttribute('data-type');
            currentCustomization.hairType = type;

            if (customizerBottleViewer) {
                customizerBottleViewer.updateHairType(type);
            }
        });
    });

    // 3.2 Color selection
    colorOptionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            colorOptionButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const hex = btn.getAttribute('data-hex');
            const name = btn.getAttribute('data-name');
            
            currentCustomization.colorHex = hex;
            currentCustomization.colorName = name;
            colorNameDisplay.textContent = name;

            if (customizerBottleViewer) {
                customizerBottleViewer.updateColor(hex);
            }
        });
    });

    // 3.3 Cap finish selection
    capOptionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            capOptionButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const capType = btn.getAttribute('data-cap');
            const colorHex = btn.getAttribute('data-cap-color');
            const roughness = parseFloat(btn.getAttribute('data-roughness') || '0.8');
            const metalness = parseFloat(btn.getAttribute('data-metalness') || '0.1');

            currentCustomization.capType = capType;
            currentCustomization.capColor = colorHex;
            currentCustomization.capRoughness = roughness;
            currentCustomization.capMetalness = metalness;

            if (customizerBottleViewer) {
                customizerBottleViewer.updateCapFinish(colorHex, roughness, metalness);
            }
        });
    });

    // 3.4 Text Label personalization
    customLabelInput.addEventListener('input', (e) => {
        let text = e.target.value.toUpperCase();
        // Remove special chars and non-alphanumeric to keep styling clean
        text = text.replace(/[^A-Z0-9\s]/gi, '');
        e.target.value = text;

        currentCustomization.labelText = text || 'BOLLY';

        if (customizerBottleViewer) {
            customizerBottleViewer.updateLabelText(currentCustomization.labelText);
        }
    });


    // ----------------------------------------------------
    // 4. Ingredient Spotlight Integration
    // ----------------------------------------------------
    const ingredientCards = document.querySelectorAll('.ingredient-card');

    ingredientCards.forEach(card => {
        card.addEventListener('click', () => {
            // Toggle active card classes
            ingredientCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            // Get ingredient parameters
            const colorHex = card.getAttribute('data-color');
            const ingName = card.querySelector('.ing-name').textContent;

            // Trigger "WOW" interaction: Modify Hero 3D bottle in real time!
            // Changes the bottle color and triggers a quick 3D spin animation.
            if (heroBottleViewer) {
                heroBottleViewer.updateColor(colorHex);
                heroBottleViewer.updateHairType(ingName.split(' ')[0]); // Takes e.g. "Tea" or "Organic"
                
                // Spin rotation animation
                gsap.to(heroBottleViewer, {
                    targetRotationY: heroBottleViewer.targetRotationY + Math.PI * 2,
                    duration: 1.6,
                    ease: 'power3.out'
                });
            }
        });
    });


    // ----------------------------------------------------
    // 5. Shopping Cart State & Drawer Mechanics
    // ----------------------------------------------------
    const cartToggleBtn = document.getElementById('cartToggleBtn');
    const cartCloseBtn = document.getElementById('cartCloseBtn');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
    const addToCartBtn = document.getElementById('addToCartBtn');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartEmptyMessage = document.getElementById('cartEmptyMessage');
    const cartDrawerFooter = document.getElementById('cartDrawerFooter');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartBadgeCount = document.getElementById('cartBadgeCount');
    const cartShopNowBtn = document.getElementById('cartShopNowBtn');

    // 5.1 Drawer toggle open/close
    const openCart = () => {
        cartDrawer.classList.add('open');
        cartDrawerOverlay.classList.add('open');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    };

    const closeCart = () => {
        cartDrawer.classList.remove('open');
        cartDrawerOverlay.classList.remove('open');
        document.body.style.overflow = '';
    };

    cartToggleBtn.addEventListener('click', openCart);
    cartCloseBtn.addEventListener('click', closeCart);
    cartDrawerOverlay.addEventListener('click', closeCart);
    cartShopNowBtn.addEventListener('click', closeCart);

    // 5.2 Add customized item to cart
    addToCartBtn.addEventListener('click', () => {
        // Create unique ID based on settings
        const itemId = `${currentCustomization.hairType}-${currentCustomization.colorHex}-${currentCustomization.capType}-${currentCustomization.labelText.replace(/\s+/g, '')}`;
        
        // Check if item already exists
        const existingItem = cartItems.find(item => item.id === itemId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            // Clone customization into new cart item
            cartItems.push({
                id: itemId,
                isKit: false,
                hairType: currentCustomization.hairType,
                colorHex: currentCustomization.colorHex,
                colorName: currentCustomization.colorName,
                capType: currentCustomization.capType,
                capName: document.querySelector('.cap-option-btn.active').textContent,
                labelText: currentCustomization.labelText,
                price: currentCustomization.price,
                quantity: 1
            });
        }

        // Render & open
        updateCartUI();
        openCart();

        // Simple button feedback animation
        gsap.fromTo(addToCartBtn, 
            { scale: 0.95 },
            { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.3)' }
        );
    });

    // 5.3 Add Gift Set Kit to cart dynamically
    const giftAddButtons = document.querySelectorAll('.gift-add-btn');
    giftAddButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const kitId = btn.getAttribute('data-kit');
            const price = parseFloat(btn.getAttribute('data-price') || '0');
            const card = btn.closest('.gift-card');
            const kitName = card.querySelector('.gift-title').textContent;
            
            // Check if kit already exists in cart
            const itemId = `kit-${kitId}`;
            const existingItem = cartItems.find(item => item.id === itemId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cartItems.push({
                    id: itemId,
                    isKit: true,
                    kitName: kitName,
                    price: price,
                    quantity: 1
                });
            }
            
            updateCartUI();
            openCart();

            gsap.fromTo(btn, 
                { scale: 0.95 },
                { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.3)' }
            );
        });
    });

    // 5.4 Render Cart elements HTML
    const updateCartUI = () => {
        const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
        cartBadgeCount.textContent = totalItemsCount;
        
        // Hide badge if empty
        if (totalItemsCount === 0) {
            cartBadgeCount.style.display = 'none';
        } else {
            cartBadgeCount.style.display = 'flex';
        }

        // Check if empty state
        if (cartItems.length === 0) {
            cartEmptyMessage.style.display = 'flex';
            cartDrawerFooter.style.display = 'none';
            // Clear existing cart items
            const oldItems = cartItemsContainer.querySelectorAll('.cart-item');
            oldItems.forEach(el => el.remove());
            return;
        }

        cartEmptyMessage.style.display = 'none';
        cartDrawerFooter.style.display = 'block';

        // Clear dynamic items, keep empty state message element
        const oldItems = cartItemsContainer.querySelectorAll('.cart-item');
        oldItems.forEach(el => el.remove());

        let subtotal = 0;

        cartItems.forEach(item => {
            subtotal += item.price * item.quantity;

            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            
            if (item.isKit) {
                // Render Kit product design details in cart
                itemEl.innerHTML = `
                    <div class="cart-item-image-wrapper">
                        <!-- Gift Box visually matching styled gift background -->
                        <div style="width: 48px; height: 75px; background: linear-gradient(135deg, #7452e2, #d4f84c); border-radius: 8px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.15); font-size: 24px; color: white;">
                            🎁
                        </div>
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-title-row">
                            <div>
                                <h4 class="cart-item-name">${item.kitName}</h4>
                                <p class="cart-item-desc">Premium Gift Set</p>
                            </div>
                            <span class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
                        </div>
                        <div class="cart-item-actions">
                            <div class="quantity-adjuster">
                                <button class="quantity-btn minus" data-id="${item.id}">-</button>
                                <span class="quantity-val">${item.quantity}</span>
                                <button class="quantity-btn plus" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-item-btn" data-id="${item.id}">Remove</button>
                        </div>
                    </div>
                `;
            } else {
                // Render custom formulated bottle details
                itemEl.innerHTML = `
                    <div class="cart-item-image-wrapper">
                        <!-- Dynamic styled mockup matching item bottle color -->
                        <div style="width: 48px; height: 75px; background-color: ${item.colorHex}; border-radius: 8px; position: relative; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.15);">
                            <!-- Pump Cap mockup -->
                            <div style="position: absolute; top: -14px; width: 18px; height: 14px; background-color: ${item.colorHex === '#1c2833' ? '#444' : '#151515'}; border-radius: 4px 4px 0 0;"></div>
                            <!-- Tiny text -->
                            <span style="color: #ffffff; font-size: 8px; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase;">${item.labelText}</span>
                        </div>
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-title-row">
                            <div>
                                <h4 class="cart-item-name">bolly Custom Blend</h4>
                                <p class="cart-item-desc">${item.hairType} formula • ${item.colorName} • ${item.capName}</p>
                                <p class="cart-item-desc" style="font-weight: 700;">Printed Label: "${item.labelText}"</p>
                            </div>
                            <span class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
                        </div>
                        <div class="cart-item-actions">
                            <div class="quantity-adjuster">
                                <button class="quantity-btn minus" data-id="${item.id}">-</button>
                                <span class="quantity-val">${item.quantity}</span>
                                <button class="quantity-btn plus" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-item-btn" data-id="${item.id}">Remove</button>
                        </div>
                    </div>
                `;
            }
            cartItemsContainer.appendChild(itemEl);
        });

        cartSubtotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;

        // Attach event listeners inside cart
        attachCartActionListeners();
    };

    const attachCartActionListeners = () => {
        // Plus Buttons
        cartItemsContainer.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const item = cartItems.find(item => item.id === id);
                if (item) {
                    item.quantity += 1;
                    updateCartUI();
                }
            });
        });

        // Minus Buttons
        cartItemsContainer.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const item = cartItems.find(item => item.id === id);
                if (item) {
                    item.quantity -= 1;
                    if (item.quantity <= 0) {
                        cartItems = cartItems.filter(i => i.id !== id);
                    }
                    updateCartUI();
                }
            });
        });

        // Remove Buttons
        cartItemsContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                cartItems = cartItems.filter(item => item.id !== id);
                updateCartUI();
            });
        });
    };

    // Checkout Proceed Handler
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        alert('Proceeding to stripe secure sandbox checkout. Thank you for orders!');
        cartItems = [];
        updateCartUI();
        closeCart();
    });


    // ----------------------------------------------------
    // 6. Navigation Bar Scroll Effects & Mobile Hamburger
    // ----------------------------------------------------
    const header = document.querySelector('.header');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileNavOverlay = document.getElementById('mobileNavOverlay');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

    // Add scroll class
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Hamburger Toggle
    mobileMenuBtn.addEventListener('click', () => {
        const isOpen = mobileNavOverlay.classList.contains('open');
        if (isOpen) {
            mobileNavOverlay.classList.remove('open');
            mobileMenuBtn.classList.remove('active');
            document.body.style.overflow = '';
        } else {
            mobileNavOverlay.classList.add('open');
            mobileMenuBtn.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    });

    // Close mobile nav when clicking a link
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileNavOverlay.classList.remove('open');
            mobileMenuBtn.classList.remove('active');
            document.body.style.overflow = '';
        });
    });


    // ----------------------------------------------------
    // 7. Interactive Reviews Carousel
    // ----------------------------------------------------
    const reviewSlides = document.querySelectorAll('.review-slide');
    const carouselDots = document.querySelectorAll('.carousel-dots .dot');
    let currentSlide = 0;
    let slideInterval = null;

    const showSlide = (index) => {
        reviewSlides.forEach(slide => slide.classList.remove('active'));
        carouselDots.forEach(dot => dot.classList.remove('active'));

        reviewSlides[index].classList.add('active');
        carouselDots[index].classList.add('active');
        currentSlide = index;

        // Slide animation GSAP
        gsap.fromTo(reviewSlides[index], 
            { opacity: 0, y: 15 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
        );
    };

    const nextSlide = () => {
        let next = (currentSlide + 1) % reviewSlides.length;
        showSlide(next);
    };

    // Auto rotate slides
    const startSlideShow = () => {
        slideInterval = setInterval(nextSlide, 7000);
    };

    const resetSlideShow = () => {
        clearInterval(slideInterval);
        startSlideShow();
    };

    // Dots listeners
    carouselDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index') || '0');
            showSlide(index);
            resetSlideShow();
        });
    });

    startSlideShow();


    // ----------------------------------------------------
    // 8. FAQ Accordion Mechanics
    // ----------------------------------------------------
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const faqItem = btn.parentElement;
            const answer = faqItem.querySelector('.faq-answer');
            const isActive = faqItem.classList.contains('active');

            // Close all items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.faq-answer').style.maxHeight = null;
            });

            // Toggle active item
            if (!isActive) {
                faqItem.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });


    // ----------------------------------------------------
    // 9. GSAP Entry & ScrollTrigger Animations
    // ----------------------------------------------------
    if (typeof gsap !== 'undefined') {
        // Register ScrollTrigger if available
        if (typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
        }

        // 9.1 Hero Intro Entrance Timeline
        const heroTl = gsap.timeline();
        heroTl.from('.logo-wrapper', { opacity: 0, x: -30, duration: 0.8, ease: 'power3.out' });
        heroTl.from('.nav-pill', { opacity: 0, y: -20, duration: 0.8, ease: 'power3.out' }, '-=0.6');
        heroTl.from('.header-right', { opacity: 0, x: 30, duration: 0.8, ease: 'power3.out' }, '-=0.8');
        
        heroTl.from('.badge-wrapper', { opacity: 0, y: 15, duration: 0.6, ease: 'power2.out' }, '-=0.4');
        heroTl.from('.hero-title span', { 
            opacity: 0, 
            y: 50, 
            stagger: 0.15, 
            duration: 0.8, 
            ease: 'power3.out' 
        }, '-=0.4');
        
        heroTl.from('.canvas-container', { opacity: 0, scale: 0.9, duration: 1.2, ease: 'power3.out' }, '-=0.8');
        heroTl.from('.accent-circle-back', { opacity: 0, scale: 0.8, duration: 1.2, ease: 'power2.out' }, '-=1.0');
        heroTl.from('.interaction-tip', { opacity: 0, y: 10, duration: 0.6, ease: 'power2.out' }, '-=0.6');
        
        heroTl.from('.hero-desc', { opacity: 0, y: 20, duration: 0.8, ease: 'power2.out' }, '-=0.8');
        heroTl.from('.explore-btn-wrapper', { opacity: 0, y: 20, duration: 0.8, ease: 'power2.out' }, '-=0.6');

        // 9.2 Scroll-Linked animations for sections (Disabled visibility animation to avoid ScrollTrigger layout shift issues)
        // Handled robustly by native IntersectionObserver below.
    }

    // ----------------------------------------------------
    // 10. Native IntersectionObserver Scroll Reveals
    // ----------------------------------------------------
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.05, // Trigger as soon as 5% of the element is visible
        rootMargin: '0px 0px -30px 0px'
    });

    document.querySelectorAll('.reveal-element').forEach(el => {
        revealObserver.observe(el);
    });

    // Refresh ScrollTrigger heights on complete window load (if loaded)
    window.addEventListener('load', () => {
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
        }
    });
});
