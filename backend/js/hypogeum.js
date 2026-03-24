import * as THREE from 'three';

// 1. SCENE SETUP
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Sky color

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 10); // start the camera behind and above the player
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. LIGHTING
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); // Soft white light
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(10, 20, 10);
scene.add(directionalLight);

// 3. ENVIRONMENT (Placeholder Floor)
// Later, you will replace this with your Blender .glb file!
const floorGeo = new THREE.BoxGeometry(50, 1, 50);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x2e8b57 }); // Sea green
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.position.y = -0.5; // Top of the floor is at Y = 0
scene.add(floor);

// 4. PLAYER SPRITE
// This is your 2D character that will always face the camera
const textureLoader = new THREE.TextureLoader();
const spriteUrl = new URL('../assets/collections/hypogeum/character_sprite.png', import.meta.url).href;
const spriteMap = textureLoader.load(
    spriteUrl,
    () => console.log('Sprite loaded:', spriteUrl),
    undefined,
    (err) => console.error('Sprite failed to load:', err, spriteUrl)
);
const spriteMaterial = new THREE.SpriteMaterial({ color: 0xffffff, map: spriteMap }); // Red placeholder
const player = new THREE.Sprite(spriteMaterial);
player.scale.set(3.5, 3.5, 3.5); // Width, Height, Depth (Depth doesn't matter for sprites)
player.position.y = 0.75; // Half of height so it sits on the floor
scene.add(player);

// 5. PHYSICS & MOVEMENT VARIABLES
const clock = new THREE.Clock(); // Used for smooth movement (Delta Time)
const playerSpeed = 8;
const jumpForce = 12;
const gravity = -30;

let velocity = new THREE.Vector3(0, 0, 0);
let isGrounded = true;

// Track Keys
const keys = { w: false, a: false, s: false, d: false, space: false };

window.addEventListener('keydown', (e) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.w = true;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.a = true;
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.s = true;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.d = true;
    if (e.code === 'Space') keys.space = true;
});

window.addEventListener('keyup', (e) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.w = false;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.a = false;
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.s = false;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.d = false;
    if (e.code === 'Space') keys.space = false;
});

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 6. MAIN GAME LOOP
function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta(); // Time passed since last frame

    // --- X & Z MOVEMENT (WASD) ---
    velocity.x = 0;
    velocity.z = 0;

    if (keys.w) velocity.z = -playerSpeed;
    if (keys.s) velocity.z = playerSpeed;
    if (keys.a) velocity.x = -playerSpeed;
    if (keys.d) velocity.x = playerSpeed;

    player.position.x += velocity.x * delta;
    player.position.z += velocity.z * delta;

    // --- Y MOVEMENT (JUMP & GRAVITY) ---
    if (keys.space && isGrounded) {
        velocity.y = jumpForce;
        isGrounded = false;
    }

    // Apply gravity
    velocity.y += gravity * delta;
    player.position.y += velocity.y * delta;

    // Floor Collision Check (Floor is at Y = 0, Player half-height is 0.75)
    if (player.position.y <= 0.75) {
        player.position.y = 0.75; // Snap back to floor
        velocity.y = 0;
        isGrounded = true;
    }

    // --- CAMERA FOLLOW ---
    // Keep the camera behind, above, and tilted down at the player
    const cameraOffsetX = 0;
    const cameraOffsetY = 5;
    const cameraOffsetZ = 10;

    // Smoothly interpolate the camera position for a softer follow effect
    camera.position.lerp(
        new THREE.Vector3(
            player.position.x + cameraOffsetX,
            player.position.y + cameraOffsetY,
            player.position.z + cameraOffsetZ
        ),
        0.1 // LERP factor (0.1 is very smooth, 1.0 is instant)
    );

    // Make the camera look directly at the player
    camera.lookAt(player.position);

    renderer.render(scene, camera);
}

// Start the loop
animate();