import './styles.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

let scene, camera, renderer, mesh, analyser, dataArray, audioContext;
let isActive = false;
let demoMode = false;

const statusElement = document.getElementById('status');
const dataLogElement = document.getElementById('data-log');
const startButton = document.getElementById('startButton');
const demoButton = document.getElementById('demoButton');
const sensitivityInput = document.getElementById('sensitivity');

function updateStatus(text, color) {
    statusElement.textContent = text;
    statusElement.style.color = color;
}

function logData(message) {
    dataLogElement.textContent = message;
}

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060916);
    scene.fog = new THREE.Fog(0x060916, 15, 80);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 14, 30);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('container-3d').appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0x9bb3ff, 0.4);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.1);
    directionalLight.position.set(10, 20, 10);
    scene.add(ambientLight, directionalLight);

    const grid = new THREE.GridHelper(80, 80, 0x2e3a71, 0x11172f);
    grid.position.y = -0.2;
    scene.add(grid);

    const geometry = new THREE.PlaneGeometry(50, 50, 120, 120);
    geometry.rotateX(-Math.PI / 2);

    const material = new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        metalness: 0.45,
        roughness: 0.25,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        emissive: 0x2e1a80,
        emissiveIntensity: 0.17,
    });

    mesh = new THREE.Mesh(geometry, material);
    mesh.translateY(0.1);
    scene.add(mesh);

    scene.add(createStarfield());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 12;
    controls.maxDistance = 80;

    window.addEventListener('resize', onWindowResize);
    animate();
}

function createStarfield() {
    const starCount = 600;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const radius = 20 + Math.random() * 40;
        positions[i * 3] = Math.cos(theta) * radius;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 2] = Math.sin(theta) * radius;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({ color: 0xd8e0ff, size: 0.15, transparent: true, opacity: 0.7 });
    return new THREE.Points(geometry, material);
}

async function startAudio() {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = audioContext.createMediaStreamSource(stream);

        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        dataArray = new Uint8Array(analyser.frequencyBinCount);

        demoMode = false;
        isActive = true;
        updateStatus('LIVE', '#4ade80');
        logData('>>> MICROFONO ACTIVO\n>>> ANALISIS EN TIEMPO REAL');
    } catch (error) {
        updateStatus('ERROR', '#f87171');
        logData('>>> NO SE PUDO ACCEDER AL MICROFONO');
        console.error(error);
    }
}

function startDemo() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    analyser = null;
    dataArray = null;
    demoMode = true;
    isActive = true;
    updateStatus('DEMO', '#facc15');
    logData('>>> MODO DEMO ACTIVADO\n>>> ANIMACION AUDIO-SIMULADA');
}

function animate() {
    requestAnimationFrame(animate);
    const time = performance.now() * 0.001;

    if (isActive) {
        const sensitivity = Number(sensitivityInput.value) / 4;
        const position = mesh.geometry.attributes.position;

        if (demoMode) {
            for (let i = 0; i < position.count; i++) {
                const x = position.getX(i);
                const z = position.getZ(i);
                const wave = Math.sin(x * 0.18 + time * 2.2) * Math.cos(z * 0.18 + time * 1.7);
                const pulse = Math.sin(time * 3 + x * 0.08) * 1.4;
                position.setY(i, wave * (1.5 + pulse) * sensitivity);
            }
        } else if (analyser) {
            analyser.getByteFrequencyData(dataArray);
            for (let i = 0; i < position.count; i++) {
                const x = position.getX(i);
                const z = position.getZ(i);
                const index = Math.floor((Math.abs(x) + Math.abs(z)) * 0.5) % dataArray.length;
                const amplitude = dataArray[index] / 255;
                const wave = Math.sin(x * 0.22 + time * 2.5) * Math.cos(z * 0.22 + time * 1.9);
                position.setY(i, wave * (1 + amplitude * 12) * sensitivity);
            }
        }

        position.needsUpdate = true;
        mesh.rotation.y += 0.0008 + sensitivity * 0.0002;
        mesh.material.emissiveIntensity = 0.12 + Math.abs(Math.sin(time * 1.2)) * 0.15;
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

startButton.addEventListener('click', startAudio);
demoButton.addEventListener('click', startDemo);

init();