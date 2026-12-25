import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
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

/** Imported models */
const dracoLoader = new DRACOLoader().setDecoderPath('./draco/')
const gltfLoader = new GLTFLoader().setDRACOLoader(dracoLoader)
let mixer = null, model = null, clips = [], requestId = 0
const paths = {
    'Fox': 'Fox/glTF/Fox.gltf',
    'Duck (glTF)': 'Duck/glTF/Duck.gltf',
    'Duck (binary)': 'Duck/glTF-Binary/Duck.glb',
    'Duck (embedded)': 'Duck/glTF-Embedded/Duck.gltf',
    'Duck (Draco)': 'Duck/glTF-Draco/Duck.gltf',
    'Flight Helmet': 'FlightHelmet/glTF/FlightHelmet.gltf'
}
const settings = { model: 'Fox', animation: 2 }
function playAnimation() {
    if (!mixer || !clips.length) return
    mixer.stopAllAction()
    mixer.clipAction(clips[settings.animation] || clips[0]).play()
}
function loadModel() {
    const id = ++requestId
    gltfLoader.load('./models/' + paths[settings.model], gltf => {
        if (id !== requestId) return
        if (mixer) mixer.stopAllAction()
        if (model) scene.remove(model)
        model = gltf.scene
        model.scale.setScalar(settings.model === 'Fox' ? 0.03 : settings.model === 'Flight Helmet' ? 3 : 1)
        scene.add(model)
        clips = gltf.animations
        mixer = clips.length ? new THREE.AnimationMixer(model) : null
        playAnimation()
    }, undefined, error => console.error('Model loading failed:', error))
}
gui.add(settings, 'model', Object.keys(paths)).onChange(loadModel)
gui.add(settings, 'animation', { Survey: 0, Walk: 1, Run: 2 }).onChange(playAnimation)
loadModel()

/**
 * Floor
 */
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({
        color: '#444444',
        metalness: 0,
        roughness: 0.5
    })
)
floor.receiveShadow = true
floor.rotation.x = - Math.PI * 0.5
scene.add(floor)

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6)
directionalLight.castShadow = true
directionalLight.shadow.mapSize.set(1024, 1024)
directionalLight.shadow.camera.far = 15
directionalLight.shadow.camera.left = - 7
directionalLight.shadow.camera.top = 7
directionalLight.shadow.camera.right = 7
directionalLight.shadow.camera.bottom = - 7
directionalLight.position.set(5, 5, 5)
scene.add(directionalLight)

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
camera.position.set(2, 2, 2)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.target.set(0, 0.75, 0)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()
let previousTime = 0

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime
    previousTime = elapsedTime

    if (mixer) mixer.update(deltaTime)
    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()