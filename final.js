//Morgan Lincicum
//Project 1

document.onmousemove = getMousePosition;

import * as THREE from 'three';
//import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const mixers = {};
const idles = {};
const selects = {};
let playerMixer;
let playerIdle;
let playerSelect;
let playerWalk;
let walking = false;
let controlLock = true;

const raycaster = new THREE.Raycaster();

const objects = [];

//cutscene variables
const scenes = {
    "opening": [
        {
            "cam": "player",
            "dialogue": [
                "Family has always been the most important thing to me in life.",
                "Nothing matters to me more than them. I would die for my lovely mate and every single one of my darling pups.",
                "Yesterday, my precious pup was taken away.",
                "After hours of desparate searching, I recieved an anonymous note telling me to come here... The Roaring Bison.",
                "I don't know what I'll find here, but I do know that I'll do anything to get my pup back!"
            ],
            "animation": {
                "target": "player",
                "name": "select"
            }
        },
        {
            "cam": "bartender",
            "dialogue": [
                "Oi, we're closed! What're you-",
                "A coyote, huh... What's a <i>meat-eater</i> like you doing here?"
            ],
            "animation": {
                "target": "bartender",
                "name": "select"
            }
        },
        {
            "cam": "player",
            "dialogue": [
                "Not the friendliest introduction... though I don't know what I expected.",
                "Let's start by talking to the bartender."
            ],
            "animation": {
                "target": "player",
                "name": "select"
            },
            "updateQuest":true,
            "endCam": "frontTavern"
        }
    ],
    "bartender": [],
    "patron": []
}
let cutscene;
let shotI;
let dialogueI;

const cameraPositions = {
    'frontTavern' : {
        'pos' : [-5, 10, 30],
        'look' : [0, 0, 0]
    },
    'backTavern' : {
        'pos' : [0, 15, 10],
        'look' : [-5, 0, -7]
    },
    'poster' : {
        'pos' : [-10, 5, -12],
        'look': [-10, 5, -14.5]
    },
    'bartender' : {
       'pos' : [7, 10, 17],
        'look': [8, 5, 4] 
    }
};
let currentCam = 'frontTavern';

let currentQuest = 0;
const quests = [
    "",
    "Talk to the bartender",
    "Confront the shifty patron",
    "Find the "
]


// ---------------------------------------------------
// Scene
// ---------------------------------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

// ---------------------------------------------------
// Camera
// ---------------------------------------------------

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);


// ---------------------------------------------------
// Renderer
// ---------------------------------------------------

const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

// ---------------------------------------------------
// Controls
// ---------------------------------------------------

//const controls = new OrbitControls(camera, renderer.domElement);

// ---------------------------------------------------
// Lights
// ---------------------------------------------------
const ambientLight = new THREE.AmbientLight(
    0xff9900,
    1
);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(
    0xffaa00,
    0.5
);
dirLight.position.set(0, 20, -20);
//dirLight.castShadow = true;
scene.add(dirLight);

//windows
const win1Light = new THREE.SpotLight(
    0xffffff,
    300
);
win1Light.position.set(-15, 15, -16);
win1Light.angle = Math.PI / 6;
win1Light.penumbra = 0.5;
win1Light.target.position.set(-15, -5, 0);   
win1Light.castShadow = true;
scene.add(win1Light);
scene.add(win1Light.target);

const win2Light = new THREE.SpotLight(
    0xffffff,
    300
);
win2Light.position.set(-8, 15, -16);
win2Light.angle = Math.PI / 6;
win2Light.penumbra = 0.5;
win2Light.target.position.set(-8, -5, 0);   
win2Light.castShadow = true;
scene.add(win2Light);
scene.add(win2Light.target);

const win3Light = new THREE.SpotLight(
    0xffffff,
    300
);
win3Light.position.set(5, 15, -16);
win3Light.angle = Math.PI / 6;
win3Light.penumbra = 0.5;
win3Light.target.position.set(5, -5, 0);   
win3Light.castShadow = true;
scene.add(win3Light);
scene.add(win3Light.target);

//fire light
const fireLight = new THREE.PointLight(
    0xff0000,
    200
);
fireLight.position.set(40, 12, -14);
fireLight.castShadow = true;
scene.add(fireLight);

//backroom window light
const winBLight = new THREE.SpotLight(
    0x9999ff,
    200
);
winBLight.position.set(26, 20, 2);
winBLight.angle = Math.PI / 6;
winBLight.penumbra = 0.1;
winBLight.target.position.set(30, 10, -5);   
winBLight.castShadow = true;
scene.add(winBLight);
scene.add(winBLight.target);

//light coming in from door
const doorLight = new THREE.PointLight(
    0xffffff,
    50
);
doorLight.position.set(-3, 1, 25);
doorLight.decay = 1.5;
doorLight.castShadow = true;
scene.add(doorLight);

// const helper = new THREE.SpotLightHelper(win1Light, 1);
// scene.add(helper);

//fix shadow artifacts (help from AI)
for (const light of [win1Light, win2Light, win3Light, winBLight, fireLight, doorLight]) {
    light.shadow.bias = -0.0001;
    light.shadow.normalBias = 0.02;
    light.shadow.camera.near = 0.1;
    light.shadow.camera.far = 50;
}


// ---------------------------------------------------
// Setting
// ---------------------------------------------------
//pos z, neg z, pos x, neg x
const room1Bounds = [22, -14, 15, -22];

let tavern;
loader.load('models/tavern2.glb', function(gltf) {
    tavern = gltf.scene;
    tavern.position.set(0, 0, 0);
    tavern.scale.set(2, 2, 2);
    scene.add(tavern);

    //enable shadows on all objects in group
    gltf.scene.traverse((object) => {
    if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;

        if(object.name !== "Piso_y_pared1_Piso_y_pared_0" && object.name !== "Pilares1_Pilares_escenario_0"){
            objects.push(object);
        }
    }
    });

    finishLoading();
});

let backroom;
loader.load('models/tavern.glb', function(gltf) {
    backroom = gltf.scene;
    backroom.position.set(38.5, 10, -20);
    backroom.scale.set(4, 4, 4);
    backroom.rotation.y = Math.PI * 2 / 2;
    scene.add(backroom);

    //enable shadows on all objects in group
    gltf.scene.traverse((object) => {
        if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;

            objects.push(object);
        }
    });

    backroom.visible = false;
});

const textureLoader = new THREE.TextureLoader();
const posterTexture = await textureLoader.loadAsync( 'textures/WantedPoster.png' );

//wanted poster
const poster = new THREE.Mesh(
    new THREE.BoxGeometry(2, 3, 0.1),
    new THREE.MeshBasicMaterial({
        map: posterTexture,
        color: 0x777777
    })
);
poster.position.set(-10, 5, -14.5);
scene.add(poster);
poster.receiveShadow = true;

//collision object on the same y level as player
const posterCollision = new THREE.Mesh(
    new THREE.BoxGeometry(4, 2, 2),
    new THREE.MeshBasicMaterial({"visible":false})
);
posterCollision.position.set(-10, 1, -14.5);
posterCollision.name = "poster";
scene.add(posterCollision);

const doorTexture = await textureLoader.loadAsync('textures/door.jpg');
//door + wall behind coyote
const doorWall = new THREE.Mesh(
    new THREE.BoxGeometry(40, 20, 0.1),
    new THREE.MeshBasicMaterial({
        map: doorTexture,
        color: 0x777777
    })
);
doorWall.position.set(8, 5, 25);
scene.add(doorWall);
doorWall.visible = false;

//the other wall
const wallTexture = await textureLoader.loadAsync('textures/wall.jpg');
const wall = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 20, 30),
    new THREE.MeshBasicMaterial({
        map: wallTexture,
         color: 0x442200
    })
);
wall.position.set(-22, 10, 0);
scene.add(wall);

// ---------------------------------------------------
// Animal Models
// ---------------------------------------------------
let player;
let king;
let bartender;
let patron;

let position;


loader.load('models/deer.glb', function(gltf) {
    const deer = gltf.scene;
    deer.position.set(-19, 0.1, -12);
    deer.rotation.y = Math.PI / 3;
    deer.scale.set(6, 6, 6);
    scene.add(deer);
    patron = deer;

    //enable shadows on all objects in group
    gltf.scene.traverse((object) => {
        if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;

            objects.push(object);

            object.name = "patron";
        }
    });

    //animation
    mixers.patron = new THREE.AnimationMixer(gltf.scene);
    const action = mixers.patron.clipAction(gltf.animations[0]);
    idles.patron = action;
    action.play();

    const select = mixers.patron.clipAction(gltf.animations[2]);
    selects.patron = select;
});

//the deer's box
loader.load('models/box.glb', function(gltf){
    const box = gltf.scene;
    box.position.set(-16, 1, -10);
    box.rotation.y = Math.PI * 10 / 3;
    scene.add(box);
    box.castShadow = true;
    box.receiveShadow = true;

    box.name = "box";

    objects.push(box);
});

//a collision object for the deer+box
const patronCollision = new THREE.Mesh(
    new THREE.BoxGeometry(8, 8, 8),
    new THREE.MeshBasicMaterial({"visible": false})
);
patronCollision.position.set(-17, 4, -11);
patronCollision.name = "patron";
scene.add(patronCollision);

loader.load('models/puma.glb', function(gltf) {
    const puma = gltf.scene;
    puma.scale.set(5, 5, 5);
    //puma.rotation.y = Math.PI * 3 / 2; 
    puma.position.set(40, 8, 3);
   
    scene.add(puma);
    king = puma;

    //enable shadows on all objects in group
    gltf.scene.traverse((object) => {
        if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;

            objects.push(object);
        }
    });

    //animation
    mixers.king = new THREE.AnimationMixer(gltf.scene);
    const action = mixers.king.clipAction(gltf.animations[3]);
    action.play();

    idles.king = action;
    selects.king = mixers.king.clipAction(gltf.animations[7]);

    puma.visible = false;
});

loader.load('models/coyote.glb', function(gltf) {
    const coyote = gltf.scene;
    coyote.scale.set(5, 5, 5);

    //fix the fact that the coyote was off center by making a separate "root" to control it from, help from AI
    coyote.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(coyote);
    const center = bounds.getCenter(new THREE.Vector3());
    const pivotOffset = new THREE.Vector3(center.x, bounds.min.y, center.z);

    const playerRoot = new THREE.Group();
    playerRoot.position.set(-3, 0.2, 22);
    playerRoot.rotation.y = Math.PI;

    // Put the model's feet-center at the root's origin.
    coyote.position.sub(pivotOffset);

    // Preserve the character's current visible position.
    playerRoot.position.add(pivotOffset.clone().applyEuler(playerRoot.rotation));

    playerRoot.add(coyote);
    scene.add(playerRoot);
    player = playerRoot;

    //enable shadows on all objects in group
    gltf.scene.traverse((object) => {
        if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;
        }
    });

    //animation
    playerMixer = new THREE.AnimationMixer(gltf.scene);
    playerIdle = playerMixer.clipAction(gltf.animations[0]);
    playerIdle.play();
    playerWalk = playerMixer.clipAction(gltf.animations[1]);
    playerSelect = playerMixer.clipAction(gltf.animations[2]);

    position = player.position.clone();
});

loader.load('models/bison.glb', function(gltf) {
    const bison = gltf.scene;
    bison.position.set(8, 0.2, 4);
    bison.rotation.y = Math.PI * 3 / 2 * 1.23;
    bison.scale.set(0.035, 0.035, 0.035);
    scene.add(bison);
    bartender = bison;

    //enable shadows on all objects in group
    gltf.scene.traverse((object) => {
        if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;

            objects.push(object);
        }
    });

    //animation
    mixers.bartender = new THREE.AnimationMixer(gltf.scene);
    const action = mixers.bartender.clipAction(gltf.animations[0]);
    action.play();

    idles.bartender = action;
    selects.bartender = mixers.bartender.clipAction(gltf.animations[2]);
});

//----------------------------------------------------------------------------
// Keyboard Event Functions
//----------------------------------------------------------------------------

//This array will hold the pressed or unpressed state of every key
var currentlyPressedKeys = [];

document.onkeydown = function handleKeyDown(event) {
   currentlyPressedKeys[event.keyCode] = true;

   //Get unshifted key character
   var c = event.keyCode;
   var key = String.fromCharCode(c);

	//Place key down detection code here
}

document.onkeyup = function handleKeyUp(event) {
   currentlyPressedKeys[event.keyCode] = false;
   
   //Get unshifted key character
   var c = event.keyCode;
   var key = String.fromCharCode(c);

	//Place key up detection code here
    //check to see if they're continuing dialogue when buttons are released
  
        if(controlLock && (key == "E" || key == " ")){
            updateCutscene();
        }
}

//isPressed(c)
//Utility function to lookup whether a key is pressed
//Only works with unshifted key symbol
// ie: use "E" not "e"
//     use "5" not "%"
function isPressed(c)
{
   var code = c.charCodeAt(0);
   return currentlyPressedKeys[code];
}

//handleKeys()
//Continuously called from animate to cause model updates based on
//any keys currently being held down
const speed = 5;
function handleKeys(delta) 
{
   //Place continuous key actions here - anything that should continue while a key is
   //held

   let x = 0;
   let z = 0;
   if (position) {
    position = player.position.clone(); 
   }
   walking = false;

   if (isPressed("W") || isPressed("&")) {
        z -= speed;
   }

   if (isPressed("A") || isPressed("%")) {
        x -= speed;
   }

   if (isPressed("S") || isPressed("(")) 
   {
        z += speed;
   }

   if (isPressed("D") || isPressed("'")) {
        x+= speed;
   }

   if(x != 0 || z != 0){
        walking = true;
        walk(x, z, delta);
   }

    if ( !controlLock && isPressed("E")){
        //interact
        checkInteraction();
   }
}


// ---------------------------------------------------
// Animation
// ---------------------------------------------------
let mouseX = 0;
let mouseY = 0;


let previousTime;

function animate(now) {

    requestAnimationFrame(animate);

    const delta = previousTime === undefined ? 0 : (now - previousTime) / 1000; 
    previousTime = now;

    //controls.update(delta);

    handleKeys(delta);

    //update animation mixers
    for (const mixer in mixers) {
        mixers[mixer].update(delta);
    }

    //stop walking animation if not walking
    if(player && !walking){
        playerWalk.stop();
        playerIdle.play();
    }

    //update player mixer
    if (playerMixer) {
        playerMixer.update(delta);
    }

    renderer.render(scene, camera);
}

animate();


function getMousePosition(event){
    mouseX = event.clientX;
    mouseY = event.clientY;
}

// ---------------------------------------------------
// Resize
// ---------------------------------------------------
{
window.addEventListener('resize', () => {

    camera.aspect =
        window.innerWidth /
        window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});
}

// ---------------------------------------------------
// Helper Functions
// ---------------------------------------------------

//HTML related
function finishLoading(){
    document.getElementById("loadingScreen").style.visibility = "hidden";

    startScene("opening");
}

function updateQuest(){
    currentQuest++;
    let text = quests[currentQuest];

    document.getElementById("quest").innerHTML = text;
}

function updateDialogue(text){
    document.getElementById("dialogue").innerHTML = text;
    document.getElementById("dialogue").style.visibility = "visible";
}

//Player Input Related
function walk(x, z, delta){
    if(!position || controlLock){
        return;
    }
    position.x += x * delta;
    position.z += z * delta;

    

    //animate
    playerIdle.stop();
    playerWalk.play();

    //check for bounds
    if (position.x > room1Bounds[2]) {
        position.x = room1Bounds[2];
    }
    if (position.x < room1Bounds[3]) {
        position.x = room1Bounds[3];
    }
    if (position.z > room1Bounds[0]) {
        position.z = room1Bounds[0];
    }
    if (position.z < room1Bounds[1]) {
        position.z = room1Bounds[1];
    }

    //check for collision
    if(! playerColliding(x, z, delta)){
        player.position.copy(position);
    }

    //check if camera changes
    if(currentCam != "backTavern" && player.position.z <= 5){
        changeCameraPosition("backTavern");
    }
    else if(currentCam != "frontTavern" && player.position.z > 5){
        changeCameraPosition("frontTavern");
    }
    //set rotation
    if (x !== 0 || z !== 0) {
        player.rotation.y = -Math.atan2(z, x) + Math.PI / 2;
    }
}

function playerColliding(x, z, delta){
    let colliding = false;

    let playerBox = new THREE.Box3().setFromObject(player);
    playerBox.translate(new THREE.Vector3(x * delta, 0, z * delta));

    for (const object of objects) {
        let objectBox = new THREE.Box3().setFromObject(object);

        if (playerBox.intersectsBox(objectBox)) {
            //console.log("Collision detected with object:", object.name);
            colliding = true;
            break;
        }
    }

    return colliding;
}

function checkInteraction(){
    const direction = new THREE.Vector3(0,0,1).applyQuaternion(player.quaternion);

    raycaster.set(player.position, direction);
    raycaster.far = 4;      

    const hits = raycaster.intersectObjects(scene.children);

    if(hits.length > 0){
        //check what it's interacting with
        for(const obj of hits) {
            
            //bartender
            if(obj.object.name == "Barra_Barra_central_0"){
                console.log("bartender!");
            }

            //patron
            if (obj.object.name == "patron"){
                console.log("patron!");
            }

            //poster
            if (obj.object.name == "poster"){
                changeCameraPosition("poster");
            }

            //boxes?

        }
        
    }
}

//Cutscene Related
function changeCameraPosition(key) {
    if(key == "player") {
        //need to add something that takes into account facing direction
        camera.position.set(player.position.x - 3, player.position.y + 3.5, player.position.z - 4);
        camera.lookAt(player.position.x, player.position.y + 1, player.position.z - 1);
        currentCam = key;

        doorWall.visible = true;
    }
    else{
        camera.position.set(cameraPositions[key]['pos'][0], cameraPositions[key]['pos'][1], cameraPositions[key]['pos'][2]);
        camera.lookAt(new THREE.Vector3(cameraPositions[key]['look'][0], cameraPositions[key]['look'][1], cameraPositions[key]['look'][2]));
        currentCam = key;
        doorWall.visible = false;
    }
}

function startScene(sceneName){
    controlLock = true;
    cutscene = scenes[sceneName];

    shotI = 0;
    let shot = cutscene[shotI];

    changeCameraPosition(shot["cam"]);

    dialogueI = 0;
    let dialogue = shot["dialogue"][dialogueI];
    updateDialogue(dialogue);

    if(shot["animation"]["target"] == "player"){
        playerMixer.stopAllAction();
        
        if(shot["animation"]["name"] == "select"){
            playerSelect.play();
        }
    }
}

//called when the player presses e or space during a cutscene
function updateCutscene(){
    //go to the next line of dialogue 
    dialogueI++;
    //if this was the last line of dialogue in this shot, move to the next shot
    if(dialogueI >= cutscene[shotI]["dialogue"].length){
        shotI++;
        //if this was the last shot in the scene, end the scene
        if(shotI >= cutscene.length){
            endScene();
        }
        //if it wasn't, update camera and animation
        else{
            let shot = cutscene[shotI];

            changeCameraPosition(shot["cam"]);

            let dialogue = shot["dialogue"][dialogueI];
            updateDialogue(dialogue);

            if(shot["animation"]["target"] == "player"){
                playerMixer.stopAllAction();
                
                if(shot["animation"]["name"] == "select"){
                    playerSelect.play();
                }
            }
            //if not player...
            else{
                let target = shot["animation"]["target"];
                mixers[target].stopAllAction();
                if(shot["animation"]["name"] == "select"){
                    selects[target].play();
                }
            }

            dialogueI = 0;
            updateDialogue(cutscene[shotI]["dialogue"][dialogueI]);

            //and if this scene updates the quest, update it
            if(cutscene[shotI]["updateQuest"]){
                updateQuest();
            }
        }
    }
    //if this was not the last line of dialogue, just update dialogue
    else{
        updateDialogue(cutscene[shotI]["dialogue"][dialogueI]);
    }
}

function nextShot(){

}

function endScene(){
    controlLock = false;
    changeCameraPosition(cutscene[shotI - 1]["endCam"]);
    document.getElementById("dialogue").style.visibility = "hidden";
    cutscene = null;

    //make everyone go back to idle animations
    playerMixer.stopAllAction();
    playerIdle.play()
    for (let x in mixers){
        mixers[x].stopAllAction();
    };
    for (let x in idles){
        idles[x].play();
    };
}