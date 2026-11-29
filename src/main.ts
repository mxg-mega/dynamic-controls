import { ControlManager } from './control_manager';
import { createClearButton, createInfoPort, initTouchCanvas, onWindowResize, resizeTouchCanvas } from './initailizers';
import './style.css'
import * as THREE from 'three';


const WINDOW_HEIGHT = window.innerHeight;
const WINDOW_WIDTH = window.innerWidth;

// create information port
const infoPort = createInfoPort();
const txt = document.createElement('p')
infoPort.appendChild(txt);

// Create clear button
const clearButton = createClearButton();

// canvases
const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const touchCanvas = initTouchCanvas();

const scene = new THREE.Scene();

// Ensure Three.js canvas is positioned
canvas.style.position = 'absolute';
canvas.style.top = '0';
canvas.style.left = '0';
canvas.style.zIndex = '1';

// touch controls
const ongoingTouches = new Map();
const cm = new ControlManager(touchCanvas, ongoingTouches);
// later we can add in built orbital controls


canvas.addEventListener("touchstart", (event) => cm.handleStart(event))
canvas.addEventListener("touchmove", (event) => cm.handleMove(event))
canvas.addEventListener("touchend", (event) => cm.handleEnd(event))


const camera = new THREE.PerspectiveCamera(75, WINDOW_WIDTH / WINDOW_HEIGHT, 1, 1000);
camera.position.set(0, 0, 15);
camera.lookAt(scene.position);

const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(1, 1, 1);


const renderer = new THREE.WebGLRenderer({
  canvas: canvas, 
  antialias: true
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(WINDOW_WIDTH, WINDOW_HEIGHT);

const group = new THREE.Group();
scene.add(group);
function createSprite(id: number | null) : THREE.Sprite {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#69f' }));
  sprite.scale.set( 1, 1, 1 );
  sprite.geometry = new THREE.TorusGeometry(1);
  (sprite as any).touchId = id;
  return sprite;
}

const boxgeometry = new THREE.BoxGeometry(1, 1, 1);
const boxMaterial = new THREE.MeshToonMaterial({color: 0x00ff00});
const box = new THREE.Mesh(boxgeometry, boxMaterial);

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const targetPoint = new THREE.Vector3();

// Clear strokes when button is clicked
clearButton.addEventListener('click', () => {
    const ctx = touchCanvas.getContext('2d');
    if (ctx) {
        ctx.clearRect(0, 0, touchCanvas.width, touchCanvas.height);
    }
    ongoingTouches.clear();
    if (group.children.length > 0) {
        group.clear();
    }
});

function updateSpritePosition(sprite: THREE.Sprite, clientX: number, clientY: number) {
  const rect = renderer.domElement.getBoundingClientRect();
  const touchNDC = new THREE.Vector2();

  touchNDC.set(((clientX - rect.left) / rect.width) * 2 - 1, 
                  -((clientY - rect.top) / rect.height) * 2 + 1);
  
  raycaster.setFromCamera(touchNDC, camera);

      const intersects = raycaster.ray.intersectPlane(groundPlane, targetPoint);
      if (intersects) {
        console.log(targetPoint);
        
        sprite.position.copy(targetPoint);
        if (!group.children.includes(sprite)){
          group.add(sprite);
        }
      }
}

// have a storage for the touches, dynamic that changes corresponding to touch states
const touchStorage: Map<number, THREE.Sprite> = new Map();

// Update info bar on touch events
canvas.addEventListener("touchstart", (event) => {
  event.preventDefault();
  const touches = event.changedTouches;
    // managing touches here for every touch
  for (const touch of touches){
    const sprite = createSprite(touch.identifier);
    updateSpritePosition(sprite, touch.clientX, touch.clientY);
    touchStorage.set(touch.identifier, sprite);
    console.log(`${touch.identifier}`)
  }
});

canvas.addEventListener('touchmove', (event) => {
  event.preventDefault();
  for (const touch of event.changedTouches){
    const sprite = touchStorage.get(touch.identifier);
    if (sprite) {
      updateSpritePosition(sprite, touch.clientX, touch.clientY);
    }
  }
})

canvas.addEventListener('touchend', (event) => {
  event.preventDefault();
  for (const touch of event.changedTouches){
    if (touchStorage.has(touch.identifier)) {
      const sprite = touchStorage.get(touch.identifier);
      if (sprite) {
        group.remove(sprite);
      }
      touchStorage.delete(touch.identifier);
    }
  }
})

// scene.add(light);
// scene.add(box);
resizeTouchCanvas(touchCanvas);
window.addEventListener('resize', () => resizeTouchCanvas(touchCanvas));
window.addEventListener('resize', () => onWindowResize(touchCanvas, camera, renderer));

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

animate();

