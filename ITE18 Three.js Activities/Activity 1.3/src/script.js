import * as THREE from 'three'
// Canvas and scene
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
const sizes = { width: 800, height: 600 }
// Show the coordinate axes and transform all three cubes together.
scene.add(new THREE.AxesHelper(2))
const group = new THREE.Group()
group.scale.y = 2
group.rotation.y = 0.2
scene.add(group)
for (const x of [-1.5, 0, 1.5]) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff0000 }))
    cube.position.x = x
    group.add(cube)
}
// Camera and renderer
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 3
scene.add(camera)
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
renderer.render(scene, camera)
