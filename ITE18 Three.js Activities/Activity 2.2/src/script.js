import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'

/**
 * Base
 */
// Debug
const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Lights
 */
// Ambient light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.3)
gui.add(ambientLight, 'intensity').min(0).max(1).step(0.001)
scene.add(ambientLight)

// Directional light
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.3)
directionalLight.position.set(2, 2, - 1)
gui.add(directionalLight, 'intensity').min(0).max(1).step(0.001)
gui.add(directionalLight.position, 'x').min(- 5).max(5).step(0.001)
gui.add(directionalLight.position, 'y').min(- 5).max(5).step(0.001)
gui.add(directionalLight.position, 'z').min(- 5).max(5).step(0.001)
scene.add(directionalLight)

/**
 * Materials
 */
const material = new THREE.MeshStandardMaterial()
material.roughness = 0.7
gui.add(material, 'metalness').min(0).max(1).step(0.001)
gui.add(material, 'roughness').min(0).max(1).step(0.001)

/**
 * Objects
 */
const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 32),
    material
)

const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 5),
    material
)
plane.rotation.x = - Math.PI * 0.5
plane.position.y = - 0.5

scene.add(sphere, plane)

// Real-time shadow maps and camera helpers
sphere.castShadow = true
plane.receiveShadow = true
directionalLight.shadow.mapSize.set(1024, 1024)
Object.assign(directionalLight.shadow.camera, { near: 1, far: 6, top: 2, right: 2, bottom: -2, left: -2 })
directionalLight.shadow.camera.updateProjectionMatrix()
directionalLight.shadow.radius = 10
const spotLight = new THREE.SpotLight(0xffffff, 0.3, 10, Math.PI * 0.3)
spotLight.position.set(0, 2, 2)
spotLight.shadow.mapSize.set(1024, 1024)
Object.assign(spotLight.shadow.camera, { fov: 30, near: 1, far: 6 })
spotLight.shadow.camera.updateProjectionMatrix()
const pointLight = new THREE.PointLight(0xffffff, 0.3)
pointLight.position.set(-1, 1, 0)
pointLight.shadow.mapSize.set(1024, 1024)
Object.assign(pointLight.shadow.camera, { near: 0.1, far: 5 })
pointLight.shadow.camera.updateProjectionMatrix()
scene.add(spotLight, spotLight.target, pointLight)
const lights = [directionalLight, spotLight, pointLight]
const helpers = lights.map(light => new THREE.CameraHelper(light.shadow.camera))
scene.add(...helpers)
const loader = new THREE.TextureLoader()
const bakedMaterial = new THREE.MeshBasicMaterial({ map: loader.load('../textures/bakedShadow.jpg') })
const sphereShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ color: 0, transparent: true, alphaMap: loader.load('../textures/simpleShadow.jpg'), depthWrite: false }))
sphereShadow.rotation.x = -Math.PI * 0.5
sphereShadow.position.y = plane.position.y + 0.01
scene.add(sphereShadow)
const settings = { mode: 'Moving fake shadow', helpers: false, animate: true }
function applyMode() {
    const real = settings.mode === 'Real-time shadows'
    renderer.shadowMap.enabled = real
    lights.forEach(l => l.castShadow = real)
    plane.material = settings.mode === 'Baked shadow' ? bakedMaterial : material
    sphereShadow.visible = settings.mode === 'Moving fake shadow'
    helpers.forEach(h => h.visible = real && settings.helpers)
}
gui.add(settings, 'mode', ['Real-time shadows', 'Baked shadow', 'Moving fake shadow']).onChange(applyMode)
gui.add(settings, 'helpers').onChange(applyMode)
gui.add(settings, 'animate')

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 1
camera.position.y = 1
camera.position.z = 2
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
renderer.shadowMap.type = THREE.PCFSoftShadowMap
applyMode()
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Animate the sphere and its alternative shadow
    if (settings.animate && settings.mode !== 'Baked shadow') {
        sphere.position.set(Math.cos(elapsedTime)*1.5, Math.abs(Math.sin(elapsedTime*3)), Math.sin(elapsedTime)*1.5)
    } else if (settings.mode === 'Baked shadow') sphere.position.set(0, 0, 0)
    sphereShadow.position.x = sphere.position.x
    sphereShadow.position.z = sphere.position.z
    sphereShadow.material.opacity = (1 - sphere.position.y) * 0.3
    helpers.forEach(h => h.update())
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()