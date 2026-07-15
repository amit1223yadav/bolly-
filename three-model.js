/**
 * bolly 3D Product Engine
 * Uses Three.js to render interactive, customizable 3D models of the shampoo bottle.
 */

class BottleViewer {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container #${containerId} not found.`);
            return;
        }

        // Configuration Options
        this.config = {
            initialColor: options.initialColor || '#7452e2',
            initialLabelText: options.initialLabelText || 'BOLLY',
            initialHairType: options.initialHairType || 'Clarify',
            capColor: options.capColor || '#151515',
            capRoughness: options.capRoughness !== undefined ? options.capRoughness : 0.8,
            capMetalness: options.capMetalness !== undefined ? options.capMetalness : 0.1,
            autoRotate: options.autoRotate !== undefined ? options.autoRotate : true,
            interactive: options.interactive !== undefined ? options.interactive : true,
            floating: options.floating !== undefined ? options.floating : true,
            initRotateX: options.initRotateX || -0.1,
            initRotateY: options.initRotateY || 0.3,
            scale: options.scale || 1.15
        };

        // Interaction State
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.targetRotationY = this.config.initRotateY;
        this.targetRotationX = this.config.initRotateX;
        this.currentRotationY = this.config.initRotateY;
        this.currentRotationX = this.config.initRotateX;
        
        // Auto-rotation tracking
        this.lastInteractTime = Date.now();
        this.idleRotateSpeed = 0.005;

        // Initialize Three.js Engine
        this.init();
    }

    init() {
        // 1. Get container dimensions
        const width = this.container.clientWidth || 400;
        const height = this.container.clientHeight || 500;

        // 2. Create Scene
        this.scene = new THREE.Scene();

        // 3. Create Camera
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        this.camera.position.set(0, 0.4, 6.2);

        // 4. Create WebGL Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.25;
        this.container.appendChild(this.renderer.domElement);

        // 5. Create Root Group for the entire bottle assembly
        this.bottleGroup = new THREE.Group();
        this.bottleGroup.scale.set(this.config.scale, this.config.scale, this.config.scale);
        this.scene.add(this.bottleGroup);

        // 6. Build the Bottle Components
        this.buildBottle();

        // 7. Setup Ground Soft Shadow Plane
        this.buildShadowPlane();

        // 8. Setup Lighting
        this.setupLights();

        // 9. Add Interaction Listeners
        if (this.config.interactive) {
            this.setupInteraction();
        }

        // 10. Start Animation Frame Loop
        this.animate();

        // 11. Handle Resize Event
        this.resizeObserver = new ResizeObserver(() => this.handleResize());
        this.resizeObserver.observe(this.container);
    }

    // Dynamic Canvas Texture Generator for direct screen-printed label look
    generateLabelTexture(colorHex, brandText, hairType) {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        // Draw solid background color
        ctx.fillStyle = colorHex;
        ctx.fillRect(0, 0, 1024, 1024);

        // Draw structural layout/decorations
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(492, 100, 40, 4);

        // top haircare badge
        ctx.font = '800 24px Outfit, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.letterSpacing = '6px';
        ctx.fillText('HAIRCARE', 512, 160);

        // Main Brand Logo: bolly
        ctx.font = 'italic 900 160px Outfit, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.letterSpacing = '-4px';
        ctx.fillText(brandText.toLowerCase(), 512, 380);

        // Active Hair Target Subtitle
        ctx.font = '800 55px Outfit, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.letterSpacing = '1px';
        ctx.fillText(hairType, 512, 530);

        // Formula label text
        ctx.font = '300 45px Outfit, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillText('Shampoo', 512, 595);

        // Decorative line
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(350, 680);
        ctx.lineTo(674, 680);
        ctx.stroke();

        // Bottle details
        ctx.font = '600 24px Outfit, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.letterSpacing = '1px';
        ctx.fillText('FROM ROOT  [ TO SHINE ]', 512, 740);

        ctx.font = '500 22px Outfit, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillText('Sulfate & Silicone Free Formula', 512, 800);

        ctx.font = '700 24px Outfit, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillText('500 ml e 16.9 fl. oz', 512, 870);

        // Return Three.js texture
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        // Shift horizontal repeat to center the text exactly on the front of the cylinder
        texture.repeat.x = 1.0;
        texture.offset.x = 0.0;
        return texture;
    }

    buildBottle() {
        // Initialize dynamic texture
        this.labelTexture = this.generateLabelTexture(
            this.config.initialColor,
            this.config.initialLabelText,
            this.config.initialHairType
        );

        // 1. Bottle Body Geometry (sleek cylinder)
        // radiusTop: 0.9, radiusBottom: 0.9, height: 2.2, segments: 64
        const bodyGeo = new THREE.CylinderGeometry(0.92, 0.92, 2.2, 64, 1, false);
        
        // Body Material (Semi-glossy, translucent physical material)
        this.bodyMaterial = new THREE.MeshPhysicalMaterial({
            map: this.labelTexture,
            roughness: 0.18,
            metalness: 0.05,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            reflectivity: 0.5,
            transmission: 0.1, // Gives a slight plastic depth glow
            thickness: 0.5
        });

        this.bottleBody = new THREE.Mesh(bodyGeo, this.bodyMaterial);
        this.bottleBody.castShadow = true;
        this.bottleBody.receiveShadow = true;
        this.bottleGroup.add(this.bottleBody);

        // 2. Rounded Shoulder Top transition (lathe or ring)
        const shoulderGeo = new THREE.CylinderGeometry(0.8, 0.92, 0.15, 64);
        this.shoulderMaterial = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(this.config.initialColor),
            roughness: 0.18,
            metalness: 0.05,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        });
        this.bottleShoulder = new THREE.Mesh(shoulderGeo, this.shoulderMaterial);
        this.bottleShoulder.position.y = 1.1 + 0.075;
        this.bottleGroup.add(this.bottleShoulder);

        // 3. Neck (small neck collar)
        const neckGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.2, 32);
        this.neckMaterial = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            roughness: 0.4,
            metalness: 0.8
        });
        const neck = new THREE.Mesh(neckGeo, this.neckMaterial);
        neck.position.y = 1.25 + 0.1;
        this.bottleGroup.add(neck);

        // 4. Dispenser Cap Collar (customizable finish)
        const capCollarGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 32);
        this.capMaterial = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(this.config.capColor),
            roughness: this.config.capRoughness,
            metalness: this.config.capMetalness,
            clearcoat: this.config.capRoughness < 0.3 ? 1.0 : 0.0
        });
        this.capCollar = new THREE.Mesh(capCollarGeo, this.capMaterial);
        this.capCollar.position.y = 1.45 + 0.13;
        this.capCollar.castShadow = true;
        this.bottleGroup.add(this.capCollar);

        // 5. Thin Dispenser Stem (connector tube)
        const stemGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.3, 16);
        this.stemMaterial = new THREE.MeshStandardMaterial({
            color: 0xdddddd,
            roughness: 0.3,
            metalness: 0.1
        });
        const stem = new THREE.Mesh(stemGeo, this.stemMaterial);
        stem.position.y = 1.71 + 0.15;
        this.bottleGroup.add(stem);

        // 6. Pump Head (nozzle mechanism)
        this.pumpHeadGroup = new THREE.Group();
        this.pumpHeadGroup.position.y = 1.86 + 0.15;

        // Vertical core center
        const coreGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.32, 32);
        const core = new THREE.Mesh(coreGeo, this.capMaterial);
        core.castShadow = true;
        this.pumpHeadGroup.add(core);

        // Horizontal spout/nozzle (sweeps forward in Z-axis)
        // To build a sleek tapered nozzle, let's use a Lathe or a composite shape.
        // A tapered horizontal cylinder rotated on X axis:
        const nozzleGeo = new THREE.CylinderGeometry(0.08, 0.18, 0.65, 32);
        const nozzle = new THREE.Mesh(nozzleGeo, this.capMaterial);
        nozzle.rotation.x = Math.PI / 2; // Orient forward
        nozzle.position.set(0, 0.08, 0.3); // Push forward in Z
        nozzle.castShadow = true;
        this.pumpHeadGroup.add(nozzle);

        // Add pump head to assembly
        this.bottleGroup.add(this.pumpHeadGroup);
    }

    buildShadowPlane() {
        // Ground shadow plane mapping a soft radial gradient shadow texture
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = 256;
        shadowCanvas.height = 256;
        const ctx = shadowCanvas.getContext('2d');

        // Draw soft black radial gradient
        const gradient = ctx.createRadialGradient(128, 128, 10, 128, 128, 110);
        gradient.addColorStop(0, 'rgba(19, 16, 28, 0.28)');
        gradient.addColorStop(0.3, 'rgba(19, 16, 28, 0.15)');
        gradient.addColorStop(1, 'rgba(19, 16, 28, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 256, 256);

        const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
        const shadowGeo = new THREE.PlaneGeometry(3.5, 3.5);
        const shadowMat = new THREE.MeshBasicMaterial({
            map: shadowTexture,
            transparent: true,
            blending: THREE.MultiplyBlending,
            depthWrite: false
        });

        this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        this.shadowMesh.rotation.x = -Math.PI / 2; // Flat on floor
        this.shadowMesh.position.y = -1.5; // Positions right under bottle body bottom
        this.scene.add(this.shadowMesh);
    }

    setupLights() {
        // Ambient soft fill light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
        this.scene.add(ambientLight);

        // Key Light (Main front light)
        this.keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
        this.keyLight.position.set(4, 5, 5);
        this.keyLight.castShadow = true;
        this.keyLight.shadow.mapSize.width = 1024;
        this.keyLight.shadow.mapSize.height = 1024;
        this.keyLight.shadow.camera.near = 0.5;
        this.keyLight.shadow.camera.far = 20;
        this.keyLight.shadow.bias = -0.001;
        this.scene.add(this.keyLight);

        // Rim/Back Light (glowing edges)
        this.rimLight = new THREE.DirectionalLight(0xffffff, 0.55);
        this.rimLight.position.set(-4, 4, -4);
        this.scene.add(this.rimLight);

        // Fill Light (soft shadow fill)
        const fillLight = new THREE.DirectionalLight(0x7452e2, 0.25);
        fillLight.position.set(-3, -2, 4);
        this.scene.add(fillLight);
    }

    setupInteraction() {
        const onStart = (e) => {
            this.isDragging = true;
            this.lastInteractTime = Date.now();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            this.previousMousePosition = { x: clientX, y: clientY };
        };

        const onMove = (e) => {
            if (!this.isDragging) return;
            this.lastInteractTime = Date.now();
            
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            const deltaX = clientX - this.previousMousePosition.x;
            const deltaY = clientY - this.previousMousePosition.y;

            // Rotation sensitivity
            this.targetRotationY += deltaX * 0.006;
            this.targetRotationX += deltaY * 0.006;

            // Constrain X rotation to avoid complete upside-down flipping
            this.targetRotationX = Math.max(-0.4, Math.min(0.4, this.targetRotationX));

            this.previousMousePosition = { x: clientX, y: clientY };
        };

        const onEnd = () => {
            this.isDragging = false;
        };

        // Desktop Mouse Listeners
        this.container.addEventListener('mousedown', onStart);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);

        // Mobile Touch Listeners
        this.container.addEventListener('touchstart', onStart, { passive: true });
        window.addEventListener('touchmove', onMove, { passive: true });
        window.addEventListener('touchend', onEnd);
    }

    // Live Customizer API to change bottle elements on the fly
    updateColor(colorHex) {
        this.config.initialColor = colorHex;
        this.shoulderMaterial.color.setHex(parseInt(colorHex.replace('#', '0x')));
        this.refreshLabel();
    }

    updateLabelText(text) {
        this.config.initialLabelText = text || 'BOLLY';
        this.refreshLabel();
    }

    updateHairType(type) {
        this.config.initialHairType = type;
        this.refreshLabel();
    }

    updateCapFinish(colorHex, roughness, metalness) {
        this.capMaterial.color.setHex(parseInt(colorHex.replace('#', '0x')));
        this.capMaterial.roughness = roughness;
        this.capMaterial.metalness = metalness;
        this.capMaterial.clearcoat = roughness < 0.3 ? 1.0 : 0.0;
        this.capMaterial.needsUpdate = true;
    }

    refreshLabel() {
        if (this.labelTexture) {
            this.labelTexture.dispose();
        }
        this.labelTexture = this.generateLabelTexture(
            this.config.initialColor,
            this.config.initialLabelText,
            this.config.initialHairType
        );
        this.bodyMaterial.map = this.labelTexture;
        this.bodyMaterial.needsUpdate = true;
    }

    handleResize() {
        if (!this.container) return;
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        // Smooth rotation interpolation (Damping/Inertia)
        this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.08;
        this.currentRotationX += (this.targetRotationX - this.currentRotationX) * 0.08;

        this.bottleGroup.rotation.y = this.currentRotationY;
        this.bottleGroup.rotation.x = this.currentRotationX;

        // Auto floating and idle spinning when not dragged
        const idleTime = Date.now() - this.lastInteractTime;
        if (!this.isDragging && idleTime > 3000) {
            if (this.config.autoRotate) {
                // Spin slowly around Y axis
                this.targetRotationY += this.idleRotateSpeed;
            }
            if (this.config.floating) {
                // Float up/down gently
                this.bottleGroup.position.y = Math.sin(time * 1.5) * 0.07;
                // Rock slightly
                this.bottleGroup.rotation.z = Math.sin(time * 0.8) * 0.03;
            }
        } else {
            // Restore default position when active
            if (this.config.floating) {
                this.bottleGroup.position.y += (0 - this.bottleGroup.position.y) * 0.05;
                this.bottleGroup.rotation.z += (0 - this.bottleGroup.rotation.z) * 0.05;
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    // Clean memory on teardown
    destroy() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        // Dispose geometries and materials
        this.bottleGroup.traverse((node) => {
            if (node instanceof THREE.Mesh) {
                if (node.geometry) node.geometry.dispose();
                if (node.material) {
                    if (Array.isArray(node.material)) {
                        node.material.forEach(m => m.dispose());
                    } else {
                        node.material.dispose();
                    }
                }
            }
        });
        if (this.labelTexture) this.labelTexture.dispose();
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.domElement.remove();
        }
    }
}

window.BottleViewer = BottleViewer;
