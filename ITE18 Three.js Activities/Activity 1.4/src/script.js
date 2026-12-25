import * as THREE from 'three'
import gsap from 'gsap'
// Canvas and scene
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
const sizes = { width: 800, height: 600 }
// Create the red cube
const geometry = new THREE.BoxGeometry(1, 1, 1)
const material = new THREE.MeshBasicMaterial({ color: 0xff0000 })
const mesh = new THREE.Mesh(geometry, material)
scene.add(mesh)
// Camera and renderer
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 3
scene.add(camera)
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
// Move the cube to x = 2 after a one-second delay.
gsap.to(mesh.position, { duration: 1, delay: 1, x: 2 })
// Render every frame so the animation is visible.
const tick = () => {
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}
tick()
