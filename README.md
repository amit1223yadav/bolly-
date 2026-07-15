# bolly — Premium 3D Shampoo Landing Page & Customizer

A high-fidelity, fully responsive, and interactive e-commerce landing page built for **bolly** haircare. It features an interactive WebGL 3D customizer studio, localized Indian Rupee (₹) pricing, a slide-out cart drawer, and seamless responsive layout animations.

---

## 📸 Screenshots

### 1. Hero Section (Interactive 3D Bottle Showcase)
The landing page opens with a premium typographic layout and a live-rendered 3D bottle in the center. The 3D model responds to mouse drags on desktop and touch gestures on mobile, drifting gently when idle.

![Bolly Hero Section](screenshots/hero.png)

---

### 2. Live Customizer Studio & Shopping Cart
In the Customizer Studio, users can choose formulas, select from 4 bottle colors, toggle dispenser cap finishes (Matte Black, Glossy White, Metallic Gold), and type custom text to be dynamically screen-printed onto the front of the bottle in real-time. Added items are managed inside a slide-out shopping bag drawer.

![Bolly Customizer & Cart](screenshots/customizer_cart.png)

---

## ✨ Features

- **Interactive 3D Model Customizer (Three.js)**: Utilizes custom composite geometries, physical materials, soft ambient highlights, rim lighting, and a dynamic HTML5 canvas-texture generator to render the bottle and custom printed text on the fly.
- **Localized Currency (₹)**: Localized throughout the Customizer, Cart Drawer, and Shop grids with Indian Rupee (₹) pricing (e.g. ₹2,499.00).
- **Signature Gift Sets Grid**: Pre-configured bundles with active cart hooks.
- **Off-Canvas Shopping Drawer**: Add items, adjust quantities, calculate subtotals, and trigger mock stripe checkouts.
- **Contact Us & Support**: Features a contact form and developer support card detailing contact info for developer **Amit Yadav** (Call: +91 72067 87699, Email: amityadav7206787698@gmail.com).
- **FAQ Accordion**: Smooth-transitioning FAQ answer blocks.
- **Native Scroll Reveal Animations**: Uses the high-performance browser `IntersectionObserver` API to trigger entrance animations without any layout shift bugs.
- **Standard NPM Server Integration**: Configured with **Vite** for local development.

---

## 🛠️ Technology Stack

- **Core**: HTML5, Vanilla CSS3 (Variables, Custom Grids, Flexbox, Transitions)
- **3D Engine**: Three.js WebGL Renderer, Orbit Damping
- **Animations**: GSAP (GreenSock Animation Platform) for Hero entrances, native CSS transforms for scroll triggers
- **Environment/Server**: Node.js, Vite

---

## 🚀 Getting Started Locally

To run the project on your local machine:

1. Clone or download the repository files.
2. Open your terminal in the project directory.
3. Install the development server dependencies:
   ```bash
   npm install
   ```
4. Start the Vite local server:
   ```bash
   npm run dev
   ```
5. Open the local address provided in your terminal (usually **`http://localhost:5173`** or **`http://localhost:5174`**).
