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
 * Textures
 */
const textureLoader = new THREE.TextureLoader()

/** Particles: random positions and RGB colors */
const count = 20000
const positions = new Float32Array(count * 3)
const colors = new Float32Array(count * 3)
for (let i = 0; i < count * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 10
    colors[i] = Math.random()
}
const originalPositions = positions.slice()
const particlesGeometry = new THREE.BufferGeometry()
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage))
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
const particleTexture = textureLoader.load('./textures/particles/2.png')
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.1, sizeAttenuation: true, transparent: true,
    alphaMap: particleTexture, depthWrite: false,
    blending: THREE.AdditiveBlending, vertexColors: true
})
const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)
const settings = { animation: 'Waves' }
gui.add(settings, 'animation', ['Waves', 'Rotation', 'Still']).onChange(() => {
    positions.set(originalPositions)
    particlesGeometry.attributes.position.needsUpdate = true
    particles.rotation.y = 0
})
gui.add(particlesMaterial, 'size', 0.01, 0.2, 0.01)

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
camera.position.set(3, 3, 6)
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

    // Update each particle's height using a sine wave.
    if (settings.animation === 'Waves') {
        for (let i = 0; i < count; i++) {
            const i3 = i * 3
            positions[i3 + 1] = Math.sin(elapsedTime + positions[i3])
        }
        particlesGeometry.attributes.position.needsUpdate = true
    } else if (settings.animation === 'Rotation') {
        particles.rotation.y = elapsedTime * 0.2
    }
    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()
