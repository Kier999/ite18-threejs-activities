import * as CANNON from 'cannon-es'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'


/**
 * Debug
 */
const gui = new dat.GUI()



/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Sounds
 */


/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()
const cubeTextureLoader = new THREE.CubeTextureLoader()

const environmentMapTexture = cubeTextureLoader.load([
    './textures/environmentMaps/0/px.png',
    './textures/environmentMaps/0/nx.png',
    './textures/environmentMaps/0/py.png',
    './textures/environmentMaps/0/ny.png',
    './textures/environmentMaps/0/pz.png',
    './textures/environmentMaps/0/nz.png'
])

/** Physics and collision sounds */
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) })
world.broadphase = new CANNON.SAPBroadphase(world)
world.allowSleep = true
const material = new CANNON.Material('default')
world.defaultContactMaterial = new CANNON.ContactMaterial(material, material, { friction: 0.1, restitution: 0.7 })
const floorBody = new CANNON.Body({ mass: 0, shape: new CANNON.Plane(), material })
floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
world.addBody(floorBody)
const hitSound = new Audio('./sounds/hit.mp3')
let soundEnabled = false
window.addEventListener('pointerdown', () => { soundEnabled = true })
function playHitSound(event) {
    const impact = event.contact.getImpactVelocityAlongNormal()
    if (soundEnabled && impact > 1.5) {
        hitSound.volume = Math.min(impact / 10, 1)
        hitSound.currentTime = 0
        hitSound.play().catch(() => {})
    }
}
const objectsToUpdate = []
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32)
const boxGeometry = new THREE.BoxGeometry(1, 1, 1)
const objectMaterial = new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.4, envMap: environmentMapTexture, envMapIntensity: 0.5 })
function addObject(geometry, scale, shape, position) {
    const mesh = new THREE.Mesh(geometry, objectMaterial)
    mesh.scale.set(...scale)
    mesh.castShadow = true
    mesh.position.copy(position)
    scene.add(mesh)
    const body = new CANNON.Body({ mass: 1, shape, material, position: new CANNON.Vec3(position.x, position.y, position.z) })
    body.addEventListener('collide', playHitSound)
    world.addBody(body)
    objectsToUpdate.push({ mesh, body })
}
function createSphere(radius, position) {
    addObject(sphereGeometry, [radius, radius, radius], new CANNON.Sphere(radius), position)
}
function createBox(w, h, d, position) {
    addObject(boxGeometry, [w, h, d], new CANNON.Box(new CANNON.Vec3(w/2, h/2, d/2)), position)
}
const randomPosition = () => ({ x: (Math.random() - 0.5)*3, y: 3, z: (Math.random() - 0.5)*3 })
const debugObject = {
    createSphere: () => createSphere(0.15 + Math.random()*0.5, randomPosition()),
    createBox: () => createBox(...Array.from({length: 3}, () => 0.2 + Math.random()), randomPosition()),
    reset: () => {
        for (const {mesh, body} of objectsToUpdate) {
            body.removeEventListener('collide', playHitSound)
            world.removeBody(body)
            scene.remove(mesh)
        }
        objectsToUpdate.length = 0
    }
}
gui.add(debugObject, 'createSphere')
gui.add(debugObject, 'createBox')
gui.add(debugObject, 'reset')
createSphere(0.5, {x: 0, y: 3, z: 0})

/**
 * Floor
 */
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({
        color: '#777777',
        metalness: 0.3,
        roughness: 0.4,
        envMap: environmentMapTexture,
        envMapIntensity: 0.5
    })
)
floor.receiveShadow = true
floor.rotation.x = - Math.PI * 0.5
floor.position.y = 0
scene.add(floor)

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.2)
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
camera.position.set(- 3, 3, 3)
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
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()
let oldElapsedTime = 0

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - oldElapsedTime
    oldElapsedTime = elapsedTime

    // Update physics
    world.step(1 / 60, Math.min(deltaTime, 0.1), 3)
    for (const {mesh, body} of objectsToUpdate) {
        mesh.position.copy(body.position)
        mesh.quaternion.copy(body.quaternion)
    }
    

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()