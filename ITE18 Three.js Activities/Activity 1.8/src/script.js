import * as THREE from 'three'
import GUI from 'lil-gui'
import { gsap } from 'gsap'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// Canvas and scene
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
const sizes = { width: window.innerWidth, height: window.innerHeight }
// Create the red cube
const geometry = new THREE.BoxGeometry(1, 1, 1)
const material = new THREE.MeshBasicMaterial({ color: 0xff0000 })
const mesh = new THREE.Mesh(geometry, material)
scene.add(mesh)
const gui = new GUI()
gui.add(mesh.position, 'y', -3, 3, 0.01).name('Elevation')
gui.add(mesh, 'visible')
gui.add(material, 'wireframe')
const parameters = { color: '#ff0000', spin: () => gsap.to(mesh.rotation, { duration: 1, y: mesh.rotation.y + Math.PI * 2 }) }
gui.addColor(parameters, 'color').onChange(value => material.color.set(value))
gui.add(parameters, 'spin')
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
