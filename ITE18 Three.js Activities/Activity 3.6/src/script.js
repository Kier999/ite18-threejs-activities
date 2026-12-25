import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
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
 * Objects
 */
const object1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff0000' })
)
object1.position.x = - 2

const object2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff0000' })
)

const object3 = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff0000' })
)
object3.position.x = 2

scene.add(object1, object2, object3)

const objectsToTest = [object1, object2, object3]
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2(2, 2)
let currentIntersect = null
const settings = { mode: 'Mouse' }
gui.add(settings, 'mode', ['Mouse', 'Fixed ray'])
const rayOrigin = new THREE.Vector3(-3, 0, 0)
const rayDirection = new THREE.Vector3(1, 0, 0).normalize()
function updateMouse(event) {
    const rect = canvas.getBoundingClientRect()
    mouse.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1)
}
canvas.addEventListener('pointermove', updateMouse)
canvas.addEventListener('pointerleave', () => mouse.set(2, 2))
canvas.addEventListener('click', event => {
    updateMouse(event)
    raycaster.setFromCamera(mouse, camera)
    const hit = raycaster.intersectObjects(objectsToTest)[0]
    if (hit) console.log('click on object ' + (objectsToTest.indexOf(hit.object) + 1))
})
scene.add(new THREE.AmbientLight('#ffffff', 0.3))
const directionalLight = new THREE.DirectionalLight('#ffffff', 0.7)
directionalLight.position.set(1, 2, 3)
scene.add(directionalLight)
let model = null
new GLTFLoader().load('./models/Duck/glTF-Binary/Duck.glb', gltf => {
    model = gltf.scene
    model.position.y = -1.2
    scene.add(model)
}, undefined, error => console.error(error))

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
camera.position.z = 3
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
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Update controls
    controls.update()

    objectsToTest.forEach((object, i) => {
        object.position.y = Math.sin(elapsedTime * [0.3, 0.8, 1.4][i]) * 1.5
        object.material.color.set('#ff0000')
    })
    scene.updateMatrixWorld(true)
    if (settings.mode === 'Fixed ray') raycaster.set(rayOrigin, rayDirection)
    else raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObjects(objectsToTest)
    for (const hit of intersects) hit.object.material.color.set('#0000ff')
    const next = settings.mode === 'Mouse' ? intersects[0]?.object || null : null
    if (next !== currentIntersect) {
        if (currentIntersect) console.log('mouse leave')
        if (next) console.log('mouse enter')
        currentIntersect = next
    }
    if (model) {
        const hovered = settings.mode === 'Mouse' && raycaster.intersectObject(model, true).length > 0
        model.scale.setScalar(hovered ? 1.2 : 1)
    }
    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()