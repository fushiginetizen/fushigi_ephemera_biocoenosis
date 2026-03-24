import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as CANNON from 'https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js';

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

// --- PHYSICS WORLD (cannon-es) ---
const world = new CANNON.World();
world.gravity.set(0, -30, 0);
world.broadphase = new CANNON.NaiveBroadphase();
world.solver.iterations = 10;

// helper to track the ground physics body (set when GLB loads)
let groundBody = null;

// GLB loader (training ground)
const gltfLoader = new GLTFLoader();
const glbUrl = new URL('../assets/glbs/training_ground.glb', import.meta.url).href;
gltfLoader.load(
    glbUrl,
    (gltf) => {
        gltf.scene.updateMatrixWorld(true);
        scene.add(gltf.scene);

        // collect geometries and apply world transform so vertices are in world space
        const geometries = [];
        gltf.scene.traverse((child) => {
            if (child.isMesh && child.geometry) {
                const geom = child.geometry.clone();
                geom.applyMatrix4(child.matrixWorld);
                geometries.push(geom);
            }
        });

        if (geometries.length === 0) {
            console.warn('No meshes found in GLB to build physics for training_ground.glb');
            return;
        }

        const merged = mergeGeometries(geometries, true);

        if (!merged.index) {
            console.warn('Merged geometry has no index; skipping trimesh creation');
            return;
        }

        const verts = Array.from(merged.attributes.position.array);
        const indices = Array.from(merged.index.array);

        try {
            const trimesh = new CANNON.Trimesh(verts, indices);
            groundBody = new CANNON.Body({ mass: 0 });
            groundBody.addShape(trimesh);
            world.addBody(groundBody);
            // remove placeholder floor now that the GLB is present
            scene.remove(floor);
            console.log('Training ground loaded and physics body created');
        } catch (err) {
            console.error('Failed to create Trimesh for training_ground.glb', err);
        }
    },
    undefined,
    (err) => console.error('Failed to load training_ground.glb', err, glbUrl)
);

// 4. PLAYER SPRITE
// This is your 2D character that will always face the camera
const textureLoader = new THREE.TextureLoader();
const spriteUrl = new URL('../assets/collections/hypogeum/character_sprite_v2.png', import.meta.url).href;
const spriteMap = textureLoader.load(
    spriteUrl,
    () => console.log('Sprite loaded:', spriteUrl),
    undefined,
    (err) => console.error('Sprite failed to load:', err, spriteUrl)
);
const spriteMaterial = new THREE.SpriteMaterial({ color: 0xffffff, map: spriteMap }); // Red placeholder
const player = new THREE.Sprite(spriteMaterial);
player.scale.set(4, 4, 4); // Width, Height, Depth (Depth doesn't matter for sprites)
player.position.y = 2; // Half of height so it sits on the floor
scene.add(player);

// 5. PHYSICS & MOVEMENT VARIABLES
const clock = new THREE.Clock(); // Used for smooth movement (Delta Time)
const playerSpeed = 8; // lateral speed (m/s)
const jumpForce = 16; // initial upward velocity for jumps

// Create a simple dynamic physics body for the player (sphere)
const playerRadius = 2;
const playerShape = new CANNON.Sphere(playerRadius);
const playerBody = new CANNON.Body({ mass: 1, shape: playerShape });
playerBody.position.set(player.position.x, player.position.y, player.position.z);
playerBody.linearDamping = 0.9; // reduce sliding
world.addBody(playerBody);

let isGrounded = false;

// Collision-based grounded detection (more reliable than position check)
playerBody.addEventListener('collide', (event) => {
    const contact = event.contact;
    if (!contact) return;
    // Determine contact normal relative to the player body
    const contactNormal = new CANNON.Vec3();
    if (contact.bi.id === playerBody.id) {
        contact.ni.negate(contactNormal);
    } else {
        contactNormal.copy(contact.ni);
    }

    // If the contact normal has a large upward component, we're on the ground
    if (contactNormal.y > 0.5) {
        isGrounded = true;
    }
});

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

// 6. MAIN GAME LOOP (physics-driven)
function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta(); // Time passed since last frame

    // --- PROCESS INPUT: compute target lateral velocity ---
    const targetVel = new CANNON.Vec3(0, playerBody.velocity.y, 0);
    if (keys.w) targetVel.z = -playerSpeed;
    if (keys.s) targetVel.z = playerSpeed;
    if (keys.a) targetVel.x = -playerSpeed;
    if (keys.d) targetVel.x = playerSpeed;

    // Apply lateral velocity directly for responsive controls
    playerBody.velocity.x = targetVel.x;
    playerBody.velocity.z = targetVel.z;

    // Jumping: only allow if grounded
    if (keys.space && isGrounded) {
        playerBody.velocity.y = jumpForce;
        isGrounded = false;
    }

    // Step the physics world (fixed timestep)
    const fixedStep = 1 / 60;
    world.step(fixedStep, delta, 3);

    // Sync Three.js sprite with physics body
    player.position.set(playerBody.position.x, playerBody.position.y, playerBody.position.z);

    // Ground check via short downward raycast (reliable for trimesh ground)
    const from = new CANNON.Vec3(playerBody.position.x, playerBody.position.y, playerBody.position.z);
    const to = new CANNON.Vec3(playerBody.position.x, playerBody.position.y - (playerRadius + 0.15), playerBody.position.z);
    const ray = new CANNON.Ray(from, to);
    const rayResult = new CANNON.RaycastResult();
    ray.intersectWorld(world, { skipBackfaces: true }, rayResult);
    if (rayResult.hasHit) {
        // if the ground is very near, consider grounded
        if (rayResult.distance <= playerRadius + 0.12) {
            isGrounded = true;
        }
    }

    // --- CAMERA FOLLOW ---
    const cameraOffsetX = 0;
    const cameraOffsetY = 5;
    const cameraOffsetZ = 10;

    camera.position.lerp(
        new THREE.Vector3(
            player.position.x + cameraOffsetX,
            player.position.y + cameraOffsetY,
            player.position.z + cameraOffsetZ
        ),
        0.1 // smooth factor
    );
    camera.lookAt(player.position);

    renderer.render(scene, camera);
}

// Start the loop
animate();