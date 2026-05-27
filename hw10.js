// 01-getting-started.js
// - import add-ons
// - default export vs named export
// - scene, background
// - camera, PerspectiveCamera
// - Setting a position
// - renderer: antialiasing, outputColorSpace, enabling shadowMap, shadowMap type,
// - renderer: setting size, setting clearColor, append renderer to html document
// - stats object
// - orbitControls object: damping
// - GUI value input
// - resize event listener
// - AxesHelper
// - GridHelper
// - ambient light
// - directional light, how to change the target of directional light, casting shadow
// - Mesh = geometry + material
// - cubeGeometry, torusKnotGeometry, planeGeometry, casting shadows, receiving shadows
// - MeshLambertMaterial, MeshPhongMaterial
// - rotation transformation
// - requestAnimationFrame

// main three.module.js library
import * as THREE from 'three';

// addons: OrbitControls (jsm/controls), Stats (jsm/libs), GUI (jsm/libs)
//
// module default export & import (library에서 export하는 것이 하나뿐인 경우):
//             export default function myFunction() { ... }
//             import myFunction from './myModule'; // 중괄호 없이 import
//
// module named export & import:
//             export myFunction() { ... };
//             export const myVariable = 42;
//             import { myFunction, myVariable } from './myModule'; // 중괄호 사용

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import Stats from 'three/addons/libs/stats.module.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';

// main scene
const scene = new THREE.Scene();
scene.backgroundColor = 0x000000;  // dark background color

// Perspective camera: fov, aspect ratio, near, far
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

// set camera position: camera.position.set(-3, 8, 2) 가 더 많이 사용됨 (약간 빠름))
camera.position.x = 0;
camera.position.y = 0;
camera.position.z = 60;

const clock = new THREE.Clock();

// add camera to the scene
scene.add(camera);

// setup the renderer
// antialias = true: 렌더링 결과가 부드러워짐
const renderer = new THREE.WebGLRenderer({ antialias: true });

// outputColorSpace의 종류
// sRGBColorSpace: 보통 monitor에서 보이는 color로, 어두운 부분을 약간 밝게 보이게 Gamma correction을 함
// sRGBColorSpace는 PBR (Physically Based Rendering), HDR(High Dynamic Range)에서는 필수적으로 사용함
// LinearColorSpace: 모든 색상을 선형으로 보이게 함
renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.shadowMap.enabled = true; // scene에서 shadow를 보이게

// shadowMap의 종류
// BasicShadowMap: 가장 기본적인 shadow map, 쉽고 빠르지만 부드럽지 않음
// PCFShadowMap (default): Percentage-Closer Filtering, 주변의 색상을 평균내서 부드럽게 보이게 함
// PCFSoftShadowMap: 더 부드럽게 보이게 함
// VSMShadowMap: Variance Shadow Map, 더 자연스러운 블러 효과, GPU에서 더 많은 연산 필요
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// 현재 열린 browser window의 width와 height에 맞게 renderer의 size를 설정
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000); // background color of the renderer (dark)
// attach renderer to the body of the html page
document.body.appendChild(renderer.domElement);

// add Stats: 현재 FPS를 보여줌으로써 rendering 속도 표시
const stats = new Stats();
// attach Stats to the body of the html page
document.body.appendChild(stats.dom);

// add OrbitControls: arcball-like camera control
const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true; // 관성효과, 바로 멈추지 않고 부드럽게 멈춤
orbitControls.dampingFactor = 0.05; // 감속 정도, 크면 더 빨리 감속, default = 0.05

// add GUI: 간단한 user interface를 제작 가능
// 사용법은 https://lil-gui.georgealways.com/
// http://yoonbumtae.com/?p=942 참고

const gui = new GUI();
const props = {
    mercuryRotSpeed: 0.02,
    mercuryOrbSpeed: 0.02,
    venusRotSpeed: 0.015,
    venusOrbSpeed: 0.015,
    earthRotSpeed: 0.01,
    earthOrbSpeed: 0.01,
    marsRotSpeed: 0.008,
    marsOrbSpeed: 0.008,
};
const mercuryFolder = gui.addFolder('Mercury');
mercuryFolder.add(props, 'mercuryRotSpeed', 0.02, 0.1).name('rotationSpeed');
mercuryFolder.add(props, 'mercuryOrbSpeed', 0.02, 0.1).name('orbitSpeed');
const venusFolder = gui.addFolder('Venus');
venusFolder.add(props, 'venusRotSpeed', 0.015, 0.1).name('rotationSpeed');
venusFolder.add(props, 'venusOrbSpeed', 0.015, 0.1).name('orbitSpeed');
const earthFolder = gui.addFolder('Earth');
earthFolder.add(props, 'earthRotSpeed', 0.01, 0.1).name('rotationSpeed');
earthFolder.add(props, 'earthOrbSpeed', 0.01, 0.1).name('orbitSpeed');
const marsFolder = gui.addFolder('Mars');
marsFolder.add(props, 'marsRotSpeed', 0.008, 0.1).name('rotationSpeed');
marsFolder.add(props, 'marsOrbSpeed', 0.008, 0.1).name('orbitSpeed');

const loader = new THREE.TextureLoader();
const mercuryTexture = loader.load('./textures/Mercury.jpg');
const venusTexture = loader.load('./textures/Venus.jpg');
const earthTexture = loader.load('./textures/Earth.jpg');
const marsTexture = loader.load('./textures/Mars.jpg');

// listen to the resize events
window.addEventListener('resize', onResize, false);
function onResize() { // resize handler
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// axes helper: x, y, z 축을 보여줌 (red, green, blue 순서))
const axesHelper = new THREE.AxesHelper(10); // 10 unit 길이의 축을 보여줌
scene.add(axesHelper);

// GridHelper: xz plane에 grid를 보여줌
const gridHelper = new THREE.GridHelper(10, 7); // size: 10, division: 7
scene.add(gridHelper);

// add ambient light
const ambientLight = new THREE.AmbientLight(0x333333);
scene.add(ambientLight);

// add directional light
const dirLight = new THREE.DirectionalLight(0xffffff);
dirLight.position.set(5, 12, 8); // 여기서 부터 (0, 0, 0) 방향으로 light ray 방향
dirLight.castShadow = true;  // 이 light가 shadow를 만들어 낼 것임
scene.add(dirLight);

/*----- Directional light의 target 위치 바꾸기 ----------------------

  // Default target 위치는 (0, 0, 0)임

  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(10, 10, 10); // 광원이 있는 위치

  // Target Object 생성 (dummy object), Mesh는 Object3D의 subclass
  const targetObject = new THREE.Object3D();
  targetObject.position.set(5, 0, 0); // Target's position
  scene.add(targetObject);

  // Light의 Target 지정
  light.target = targetObject;
  scene.add(light);
-----------------------------------------------------------------*/

const sunGeometry = new THREE.SphereGeometry(10, 32, 32); // radius, widthSegments, heightSegments

const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 }); // MeshBasicMaterial은 빛의 영향을 받지 않음

const sun = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sun);

const mercuryGeometry = new THREE.SphereGeometry(1.5, 32, 32);

const mercuryMaterial = new THREE.MeshLambertMaterial({ color: 0xa6a6a6, map: mercuryTexture });

const mercury = new THREE.Mesh(mercuryGeometry, mercuryMaterial);

mercury.position.x = 20;

let mercuryState = {
    orb: 0,
    rot: 0
}
scene.add(mercury);

const venusGeometry = new THREE.SphereGeometry(3, 32, 32);

const venusMaterial = new THREE.MeshLambertMaterial({ color: 0xe39e1c, map: venusTexture });

const venus = new THREE.Mesh(venusGeometry, venusMaterial);

venus.position.x = 35;

let venusState = {
    orb: 0,
    rot: 0
}
scene.add(venus);

const earthGeometry = new THREE.SphereGeometry(4, 32, 32);

const earthMaterial = new THREE.MeshLambertMaterial({ color: 0x3498db, map: earthTexture });

const earth = new THREE.Mesh(earthGeometry, earthMaterial);

earth.position.x = 50;

let earthState = {
    orb: 0,
    rot: 0
}
scene.add(earth);

const marsGeometry = new THREE.SphereGeometry(2.5, 32, 32);

const marsMaterial = new THREE.MeshLambertMaterial({ color: 0xff5733, map: marsTexture });

const mars = new THREE.Mesh(marsGeometry, marsMaterial);

mars.position.x = 65;

let marsState = {
    orb: 0,
    rot: 0
}
scene.add(mars);


function rotatePlanet(planet, rotSpeed, orbSpeed, delta, rad, state) {
    state.orb += orbSpeed * delta % (2 * Math.PI);
    state.rot += rotSpeed * delta % (2 * Math.PI);
    planet.position.x = rad * Math.cos(state.orb * 60);
    planet.position.y = rad * Math.sin(state.orb * 60);
    planet.rotation.z = state.rot * 60;
}

function animate(timestamp) {

    // stats와 orbitControls는 매 frame마다 update 해줘야 함
    stats.update();
    orbitControls.update();
    let delta = clock.getDelta();
    rotatePlanet(mercury, props.mercuryRotSpeed, props.mercuryOrbSpeed, delta, 20, mercuryState);
    rotatePlanet(venus, props.venusRotSpeed, props.venusOrbSpeed, delta, 35, venusState);
    rotatePlanet(earth, props.earthRotSpeed, props.earthOrbSpeed, delta, 50, earthState);
    rotatePlanet(mars, props.marsRotSpeed, props.marsOrbSpeed, delta, 65, marsState);
    // 모든 transformation 적용 후, renderer에 렌더링을 한번 해 줘야 함
    renderer.render(scene, camera);

    // 다음 frame을 위해 requestAnimationFrame 호출
    requestAnimationFrame(animate);
}

animate();
