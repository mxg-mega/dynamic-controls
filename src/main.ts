import { ControlManager } from './control_manager';
import './style.css'
import * as THREE from 'three';


const infoPort = document.createElement('div');
infoPort.id = 'infoPort';
infoPort.style.background = '#63696960';
infoPort.style.width = '15%';
infoPort.style.height = '15%';
infoPort.style.display = 'block';
infoPort.style.position = 'absolute';
infoPort.style.top = '10px';
infoPort.style.left = '10px';
infoPort.style.zIndex = '100';

// document.createElement('')
// document.querySelector('div')?.appendChild()

document.body.appendChild(infoPort);

// Create clear button
const clearButton = document.createElement('button');
clearButton.textContent = 'Clear Strokes';
clearButton.style.position = 'absolute';
clearButton.style.top = '10px';
clearButton.style.right = '10px';
clearButton.style.padding = '10px 20px';
clearButton.style.background = '#63696960';
clearButton.style.color = '#ffffff';
clearButton.style.border = 'none';
clearButton.style.borderRadius = '5px';
clearButton.style.cursor = 'pointer';
clearButton.style.zIndex = '100';
clearButton.style.fontSize = '16px';
document.body.appendChild(clearButton);

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const scene = new THREE.Scene();

// Ensure Three.js canvas is positioned
canvas.style.position = 'absolute';
canvas.style.top = '0';
canvas.style.left = '0';
canvas.style.zIndex = '1';

// Create a separate 2D canvas for touch trails
const touchCanvas = document.createElement('canvas');
touchCanvas.id = 'touchCanvas';
touchCanvas.style.position = 'absolute';
touchCanvas.style.top = '0';
touchCanvas.style.left = '0';
touchCanvas.style.width = '100%';
touchCanvas.style.height = '100%';
touchCanvas.style.zIndex = '10';
touchCanvas.style.pointerEvents = 'none';  // Let touches pass through to WebGL canvas
document.body.appendChild(touchCanvas);

const ongoingTouches = new Map();
const cm = new ControlManager(touchCanvas, ongoingTouches);

// Clear strokes when button is clicked
clearButton.addEventListener('click', () => {
    const ctx = touchCanvas.getContext('2d');
    if (ctx) {
        ctx.clearRect(0, 0, touchCanvas.width, touchCanvas.height);
    }
    ongoingTouches.clear();
});

canvas.addEventListener("touchstart", (event) => cm.handleStart(event))
canvas.addEventListener("touchmove", (event) => cm.handleMove(event))
canvas.addEventListener("touchend", (event) => cm.handleEnd(event))

// Set touch canvas size to match window
function resizeTouchCanvas() {
    touchCanvas.width = window.innerWidth;
    touchCanvas.height = window.innerHeight;
}
resizeTouchCanvas();
window.addEventListener('resize', resizeTouchCanvas);

infoPort.style.color = '#ffffff'
const txt = document.createElement('p')
infoPort.appendChild(txt);

const WINDOW_HEIGHT = window.innerHeight;
const WINDOW_WIDTH = window.innerWidth;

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
const sprite1 = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#69f' }));
// sprite1.material. = true;
sprite1.scale.set( 1, 1, 1 );

const boxgeometry = new THREE.BoxGeometry(1, 1, 1);
const boxMaterial = new THREE.MeshToonMaterial({color: 0x00ff00});
const box = new THREE.Mesh(boxgeometry, boxMaterial);

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const targetPoint = new THREE.Vector3();

function updateSpritePosition(clientX: number, clientY: number) {
  const rect = renderer.domElement.getBoundingClientRect();
  const touchNDC = new THREE.Vector2();
  const worldPos = new THREE.Vector3();

  touchNDC.set(((clientX - rect.left) / rect.width) * 2 - 1, 
                  -((clientY - rect.top) / rect.height) * 2 + 1);
  
  // worldPos.set(touchNDC.x, touchNDC.y, 0.5);
  raycaster.setFromCamera(touchNDC, camera);

      const intersects = raycaster.ray.intersectPlane(groundPlane, targetPoint);
      if (intersects) {
        console.log(targetPoint);
        
        sprite1.position.copy(targetPoint);
        if (!group.children.includes(sprite1)){
          group.add(sprite1);
        }
      }
}

// Update info bar on touch events
canvas.addEventListener("touchstart", (event) => {
    const touches = event.touches;
    if (touches.length > 0) {
      const touch = touches[0];
      updateSpritePosition(touch.clientX, touch.clientY);
      txt.textContent = `Touch Start: X=${touch.pageX}, Y=${touch.pageY}`;
    }
});

canvas.addEventListener('touchmove', (event) => {
  if (event.touches.length > 0){
    const touch = event.touches[0];
    updateSpritePosition(touch.clientX, touch.clientY);
    txt.textContent = `Touch Move: X=${touch.pageX}, Y=${touch.pageY}`;
  }
})

canvas.addEventListener('touchend', (event) => {
  group.remove(sprite1);
})

// scene.add(light);
// scene.add(box);

function onWindowResize() {
  resizeTouchCanvas();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

animate();