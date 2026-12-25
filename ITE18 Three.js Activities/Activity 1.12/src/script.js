import * as THREE from 'three'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import fontData from 'three/examples/fonts/helvetiker_regular.typeface.json'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// Canvas and scene
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
const sizes = { width: window.innerWidth, height: window.innerHeight }
const material = new THREE.MeshMatcapMaterial({ matcap: new THREE.TextureLoader().load(import.meta.env.BASE_URL + 'textures/matcap.png') })
const font = new FontLoader().parse(fontData)
const geometry = new TextGeometry('Hello Three.js', { font, size: 0.5, height: 0.2, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 4 })
geometry.center()
scene.add(new THREE.Mesh(geometry, material))
const donutGeometry = new THREE.TorusGeometry(0.3, 0.2, 20, 45)
for (let i = 0; i < 100; i++) {
    const donut = new THREE.Mesh(donutGeometry, material)
    donut.position.set(...Array.from({length: 3}, () => (Math.random() - 0.5) * 10))
    donut.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0)
    donut.scale.setScalar(Math.random())
    scene.add(donut)
}
// Camera and renderer
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 6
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
