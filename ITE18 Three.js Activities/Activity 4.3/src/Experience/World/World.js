import Floor from './Floor.js'
import Fox from './Fox.js'
import Environment from './Environment.js'
export default class World {constructor(e){e.resources.on('ready',()=>{this.floor=new Floor(e);this.fox=new Fox(e);this.environment=new Environment(e)})} update(){this.fox?.update()} }
