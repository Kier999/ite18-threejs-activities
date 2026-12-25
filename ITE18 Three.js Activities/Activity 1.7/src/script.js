import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// Canvas and scene
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
const sizes = { width: window.innerWidth, height: window.innerHeight }
const geometry = new THREE.BufferGeometry()
const positions = new Float32Array(50 * 3 * 3)
for (let i = 0; i < positions.length; i++) positions[i] = (Math.random() - 0.5) * 4
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0xff0000, wireframe: true }))
scene.add(mesh)
// Camera and renderer
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 3
scene.add(camera)
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})
window.addEventListener('dblclick', () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else canvas.requestFullscreen()
})
// Drag to orbit, right-drag to pan, and scroll to zoom.
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
const tick = () => {
    controls.update()
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}
tick()
