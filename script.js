// Header scroll state
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
});

// Reduced motion check
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- THREE.JS HERO SCENE ----------
const canvas = document.getElementById('hero-canvas');
let scene, camera, renderer, core, wireOuter, particles;
let mouseX = 0, mouseY = 0, targetRotX = 0, targetRotY = 0;

function initScene() {
    scene = new THREE.Scene();

    const width = canvas.clientWidth || window.innerWidth * 0.56;
    const height = canvas.clientHeight || window.innerHeight;

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 9);

    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);

    // Group representing a "processor core": layered icosahedra, wireframe + solid
    core = new THREE.Group();

    const innerGeo = new THREE.IcosahedronGeometry(1.5, 1);
    const innerMat = new THREE.MeshBasicMaterial({
        color: 0xD4A857,
        wireframe: true,
        transparent: true,
        opacity: 0.85
    });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    core.add(inner);

    const midGeo = new THREE.IcosahedronGeometry(2.3, 0);
    const midMat = new THREE.MeshBasicMaterial({
        color: 0x5FB3A3,
        wireframe: true,
        transparent: true,
        opacity: 0.35
    });
    const mid = new THREE.Mesh(midGeo, midMat);
    core.add(mid);

    const outerGeo = new THREE.IcosahedronGeometry(3.1, 0);
    const outerMat = new THREE.MeshBasicMaterial({
        color: 0xF1EDE4,
        wireframe: true,
        transparent: true,
        opacity: 0.12
    });
    wireOuter = new THREE.Mesh(outerGeo, outerMat);
    core.add(wireOuter);

    // Floating particles = "data points"
    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 140;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const r = 4.2 + Math.random() * 2.2;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
        color: 0xD4A857,
        size: 0.045,
        transparent: true,
        opacity: 0.55
    });
    particles = new THREE.Points(particleGeo, particleMat);

    scene.add(core);
    scene.add(particles);

    canvas.classList.add('loaded');
}

function onResize() {
    if (!renderer) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
}

function onMouseMove(e) {
    mouseX = (e.clientX / window.innerWidth) - 0.5;
    mouseY = (e.clientY / window.innerHeight) - 0.5;
}

let clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!prefersReduced) {
        core.rotation.y = t * 0.15;
        core.rotation.x = t * 0.08;
        wireOuter.rotation.y = -t * 0.05;
        particles.rotation.y = t * 0.03;

        targetRotX += (mouseY * 0.4 - targetRotX) * 0.04;
        targetRotY += (mouseX * 0.4 - targetRotY) * 0.04;
        core.rotation.x += targetRotX * 0.3;
        core.rotation.y += targetRotY * 0.3;
    } else {
        core.rotation.y = 0.4;
        core.rotation.x = 0.2;
    }

    renderer.render(scene, camera);
}

if (window.WebGLRenderingContext) {
    initScene();
    animate();
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove);
} else {
    canvas.style.display = 'none';
}