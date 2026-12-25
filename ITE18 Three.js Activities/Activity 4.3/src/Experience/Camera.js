import * as THREE from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
export default class Camera {constructor(e){this.sizes=e.sizes;this.instance=new THREE.PerspectiveCamera(35,e.sizes.width/e.sizes.height,.1,100);this.instance.position.set(6,4,8);e.scene.add(this.instance);this.controls=new OrbitControls(this.instance,e.canvas);this.controls.enableDamping=true} resize(){this.instance.aspect=this.sizes.width/this.sizes.height;this.instance.updateProjectionMatrix()} update(){this.controls.update()} }
