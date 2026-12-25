import * as THREE from 'three'
import GUI from 'lil-gui'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// Canvas and scene
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
const sizes = { width: window.innerWidth, height: window.innerHeight }
const material = new THREE.MeshStandardMaterial({ color: 0x88aaff, metalness: 0.5, roughness: 0.25 })
const gui = new GUI()
gui.add(material, 'metalness', 0, 1, 0.01)
gui.add(material, 'roughness', 0, 1, 0.01)
const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), material)
const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
const torus = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.2, 32, 64), material)
sphere.position.x = -1.3; torus.position.x = 1.3
scene.add(sphere, plane, torus)
scene.add(new THREE.AmbientLight(0xffffff, 0.5))
const light = new THREE.PointLight(0xffffff, 1)
light.position.set(2, 3, 4); scene.add(light)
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
    sphere.rotation.y += 0.01
    plane.rotation.y += 0.01
    torus.rotation.y += 0.01
    controls.update()
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}
tick()
