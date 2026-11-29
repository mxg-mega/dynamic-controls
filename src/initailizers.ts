import * as THREE from 'three';

// Set touch canvas size to match window
export function resizeTouchCanvas(touchCanvas: HTMLCanvasElement) {
    touchCanvas.width = window.innerWidth;
    touchCanvas.height = window.innerHeight;
}

export function onWindowResize(
  touchCanvas: HTMLCanvasElement, 
  camera: THREE.PerspectiveCamera, 
  renderer : THREE.WebGLRenderer
) {
  resizeTouchCanvas(touchCanvas);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

export function initTouchCanvas() : HTMLCanvasElement {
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
  return touchCanvas;
}

export function createInfoPort() : HTMLDivElement {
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
  infoPort.style.color = '#ffffff'
  document.body.appendChild(infoPort);
  return infoPort;
}

export function createClearButton() {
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
  return clearButton;
}