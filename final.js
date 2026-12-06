//Morgan Lincicum
//Project 1

document.onmousemove = getMousePosition;

import * as THREE from 'three';
//import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

//audio variables
const listener = new THREE.AudioListener();
const audioLoader = new THREE.AudioLoader();
const noises = {};

//animation variables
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

//object interaction variables
const raycaster = new THREE.Raycaster();

const objects = [];

//cutscene variables
let keyFound = false;

//scenes contain lists of shots, which contain camera shots, lists of dialogue lines, animations, and audio
const scenes = {
    "opening": [
        {
            "cam": "player",
            "audio": "playerNoise",
            "dialogue": [
                "Family has always been the most important thing to me in life.",
                "Nothing matters to me more than them. I would die for my lovely mate and every single one of my darling pups.",
                "Yesterday, my precious youngest pup was taken away.",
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
            "audio": "bartenderNoise",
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
            "audio": "playerNoise",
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
    "bartender": [
        {
            "cam":"bartender",
            "audio": "bartenderNoise",
            "animation": {
                "target": "bartender",
                "name" : "select"
            },
            "dialogue": [
                "You going to explain yourself, or do I need to kick you out?"
            ]
        },
        {
            "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "<i>I see why they call it the </i> Roaring <i> Bison...</i>"
            ]
        },
        {
            "cam": "player",
            "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "I got a note telling me to come here. Safe to assume you didn't give it to me?"
            ]
        },
        {
            "cam": "bartender",
            "audio": "bartenderNoise",
            "animation": {
                "target": "bartender",
                "name": "idle"
            },
            "dialogue": [
                "Can't say that I did. Nor do I know who would have...",
                "Anyone who knows me knows I wouldn't want any carnivores coming in here!"
            ]
        },
        {
            "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "<i>As if I'd like to come to this side of town with the way you treat me...</i>"
            ]
        },
        {
            "cam": "patron",
            "audio": "playerNoise",
            "animation": {
                "target": "patron",
                "name": "idle"
            },
            "dialogue": [
                "Didn't you say you're closed? Who's that over there?"
            ]
        },
        {
            "cam": "bartender",
            "audio": "bartenderNoise",
            "animation": {
                "target": "bartender",
                "name": "idle"
            },
            "dialogue": [
                "Hmphhh... You're sure a nosy one, aren't you?",
                "They're one of our overnight guests. What's it to you?"
            ]
        },
        {
            "cam": "player",
            "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "So you have guests? Could it be one of them that sent me this note?"
            ]
        },
        {
            "cam": "bartender",
            "audio": "bartenderNoise",
            "animation": {
                "target": "bartender",
                "name": "idle"
            },
            "dialogue": [
                "I suppose that's possible. That one over there's not a regular, so I wouldn't know.",
                "They have been acting a little shady... Not sure what they've got in that box over there, and I'm pretty sure they snuck a guest in last night.",
                "But I try not to ask questions. They rented the room, so who am I to stop them from having a guest?",
                "Money's money, am I right? I suppose I'd even let a <i>carnivore</i> stay here if they paid."
            ]
        },
        {
            "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "<i>Interesting. Sounds like this shady patron is my best suspect.</i>"
            ]
        },
        {
            "cam": "player",
            "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "Mind if I ask them a few questions?"
            ]
        },
        {
            "cam": "bartender",
            "audio": "bartenderNoise",
            "animation": {
                "target": "bartender",
                "name": "idle"
            },
            "dialogue": [
                "I suppose it wouldn't hurt. Just don't take too long."
            ],
            "updateQuest": true,
            "endCam": "frontTavern"
        }
    ],
    "bartenderTwo" : [
        {
            "cam": "bartender",
            "audio": "bartenderNoise",
            "animation": {
                "target": "bartender",
                "name": "idle"
            },
            "dialogue": [
                "Hurry up and get out of here if you're done!"
            ],
            "endCam": "frontTavern"
        }
    ],
    "patron": [
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "select"
            },
            "dialogue": [
                "Huh? Whaddyou want?"
            ] 
        },
        {
          "cam": "player",
          "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "You wouldn't happen to be the one who left me a note this morning, would you?"
            ] 
        },
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "select"
            },
            "dialogue": [
                "A note?",
                "...",
                "...",
                "I might have the information to help you, but I'll need something from you first."
            ] 
        },
        {
          "cam": "player",
          "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "You have information?! Tell me!"
            ] 
        },
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "idle"
            },
            "dialogue": [
                "W-whoah, slow down there!",
                "I ain't got what you're looking for exactly, but I know who you need to talk to.",
                "Only, I figure we can do a little exchange, see?",
                "I'm looking for something myself."
            ] 
        },
        {
          "cam": "player",
          "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "And what's that?"
            ] 
        },
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "idle"
            },
            "dialogue": [
                "I had a very important key in this box, but I can't find it now.",
                "I think it might've gotten mixed up with some of the tavern's stuff when they were cleaning last night.",
                "If so it's probably in one of these boxes around here.",
                "I can't leave this box alone... don't ask why. It ain't any of your business.",
                "But could you look around the tavern for me?",
                "If you bring me the key, I'll tell you who you're looking for."
            ] 
        },
        {
          "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "<i>Shady is right... But I guess I have no choice.</i>",
                "<i>I just hope I'm not helping this guy do anything illicit.</i>"
            ] 
        },
        {
          "cam": "player",
          "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "You've got a deal."
            ],
            "updateQuest" : true,
            "endCam": "backTavern" 
        }
    ],
    "patronNoKey": [
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "select"
            },
            "dialogue": [
                "Got my key or what?"
            ],
            "endCam": "backTavern" 
        }
    ],
    "patronIdle": [
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "select"
            },
            "dialogue": [
                "Huh? Whaddyou want?"
            ],
            "endCam": "backTavern" 
        }
    ],
    "patronTwo": [
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "select"
            },
            "dialogue": [
                "Ah! Perfect! Give it here!"
            ]
        },
        {
          "cam": "player",
          "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "Hey now, not until you tell me what you know!"
            ]
        },
        {
          "cam": "patron2",
          "audio": "patronNoise",
            "animation": {
                "target": "patron",
                "name": "select"
            },
            "dialogue": [
                "Yeah, yeah...",
                "The one who sent you that note is in the back room right now.",
                "Take this key and go see him, but be hush-hush about it, alright?",
                "Not that I think that bison would really care..."
            ]
        },
        {
          "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "<i>Finally... Let's see what this is all about.</i>"
            ],
            "updateQuest": true,
            "endCam" : "backTavern"
        }
    ],
    "chest1": [
        {
          "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "It seems like this one is locked. Well, probably won't be here."
            ],
            "endCam": "backTavern" 
        }
    ],
    "chest2": [
        {
          "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "Ah, there it is! Hopefully this is the key they're looking for."
            ],
            "endCam": "backTavern" 
        }
    ],
    "crate1": [
        {
          "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "Nope, nothing here."
            ],
            "endCam": "frontTavern" 
        }
    ],
    "crate2": [
        {
          "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "I think I'd see it if it were on top of one of these. Maybe behind the stairs?"
            ],
            "endCam": "frontTavern" 
        }
    ],
    "backroom": [
        {
          "cam": "backroom",
            "animation": {
                "target": "king",
                "name": "idle"
            },
            "dialogue": [
                "<i>Ka-chunk</i>"
            ]
        },
        {
          "cam": "king",
          "audio": "kingNoise",
            "animation": {
                "target": "king",
                "name": "idle"
            },
            "dialogue": [
                "Oh? And who are you?"
            ]
        },
        {
          "cam": "player",
            "animation": {
                "target": "player",
                "name": "idle"
            },
            "dialogue": [
                "<i>Who the...?</i>",
                "<i>...this must be who sent me the note.</i>"
            ],
            "updateQuest": true
        },
        {
          "cam": "player",
          "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "Are you the one who sent me a note this morning?"
            ]
        },
        {
          "cam": "king",
          "audio": "kingNoise",
            "animation": {
                "target": "king",
                "name": "idle"
            },
            "dialogue": [
                "I may have had something to do with it..."
            ]
        },
        {
          "cam": "player",
          "audio": "playerNoise",
            "animation": {
                "target": "player",
                "name": "select"
            },
            "dialogue": [
                "Do you know where my pup is?! Tell me!"
            ]
        },
        {
          "cam": "king",
          "audio": "kingNoise",
            "animation": {
                "target": "king",
                "name": "idle"
            },
            "dialogue": [
                "Relax now, runt. I'll tell you.",
                "Sit down and I'll tell you the story from the start..."
            ],
            "endCam" : "backroom",
            "endGame" : true
        }
    ]
}
let cutscene;
let shotI;
let dialogueI;

const cameraPositions = {
    'frontTavern' : {
        'pos' : [0, 10, 30],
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
       'pos' : [7, 7, 17],
        'look': [8, 5, 4] 
    },
    'patron' : {
        'pos' : [-5, 7, 5],
        'look': [-19, 5, -12] 
    },
    'patron2' : {
        'pos' : [-12, 7, -6],
        'look': [-19, 2, -12] 
    },
    'stairs' : {
        'pos' : [2, 15, -10],
        'look': [10, 9, -12] 
    },
    'backroom' : {
        'pos' : [15, 20, -5],
        'look': [30, 10, -5] 
    },
    'king' : {
        'pos' : [25, 15, -15],
        'look': [40, 10, -8] 
    }
};
let currentCam = 'frontTavern';

let currentQuest = 0;
const quests = [
    "",
    "Talk to the bartender",
    "Confront the shady patron",
    "Search the boxes for the missing key",
    "Give the key to the shady patron",
    "Head to the back room <br>(Press E at the stairs)",
    "Head to the back room <br>(Press E at the door)",
    "Talk to the puma"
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

camera.add(listener);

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

//---------------------------------------------------
// Audio
// ---------------------------------------------------
const music = new THREE.Audio(listener);
audioLoader.load("audio/bgMusic.mp3", function(buffer) {
    music.setBuffer(buffer);
    music.setVolume(0.25);
    music.duration = 13;
    music.setLoop(true);
})

const sfx = new THREE.Audio(listener);
sfx.setVolume(1);
sfx.setLoop(false);
sfx.duration = 0.75;
audioLoader.load("audio/dragon-studio-deer-snort-472365.mp3", function(buffer){
    noises.patronNoise = buffer;
})
audioLoader.load("audio/freesound_community-footsteps-on-wood-floor-14735.mp3", function(buffer){
    noises.walkingNoise = buffer;
})
audioLoader.load("audio/magiaz-ox_mooing-416700.mp3", function(buffer){
    noises.bartenderNoise = buffer;
})
audioLoader.load("audio/sondangsirait419-harimau-220046.mp3", function(buffer){
    noises.kingNoise = buffer;
})
audioLoader.load("audio/spinopel-street-dog-290841.mp3", function(buffer){
    noises.playerNoise = buffer;
})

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

//put a collision object at the top of the stairs to stop you from walking off
let stairTop = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshBasicMaterial({
        "visible": false
    })
);
stairTop.position.set(3, 9, -12);
scene.add(stairTop);
objects.push(stairTop);

//invisible object as door interactable
let doorInteractable = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 5),
    new THREE.MeshBasicMaterial({
        "visible" : false
    })
)
doorInteractable.position.set(15, 9, -12);
scene.add(doorInteractable);
doorInteractable.name = "door";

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

const backroomWallTexture = await textureLoader.loadAsync('textures/backroomWall.jpg');
backroomWallTexture.anisotropy = 0.1;
backroomWallTexture.depth = 0.1;
backroomWallTexture.wrapS = THREE.RepeatWrapping;
backroomWallTexture.wrapT = THREE.RepeatWrapping;
backroomWallTexture.repeat.set(4,4);

//wall to finish out the backroom
const backroomWall = new THREE.Mesh(
    new THREE.BoxGeometry(30, 20, 0.1),
    new THREE.MeshBasicMaterial({
        "map": backroomWallTexture,
        "color": 0x332200
    })
);
backroomWall.position.set(30, 17, -18);
scene.add(backroomWall);
objects.push(backroomWall);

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
    new THREE.BoxGeometry(0.1, 20, 40),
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
    selects.king = mixers.king.clipAction(gltf.animations[5]);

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
  
        if(controlLock && key == " "){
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
        if(currentCam == "stairs" || currentCam == "backroom") {
            x += speed;
        }
        else {
            z -= speed;
        }
   }

   if (isPressed("A") || isPressed("%")) {
        if(currentCam == "stairs" || currentCam == "backroom") {
            z -= speed;
        }
        else {
            x -= speed;
        }
   }

   if (isPressed("S") || isPressed("(")) 
   {
        if(currentCam == "stairs" || currentCam == "backroom") {
            x -= speed;
        }
        else {
            z += speed;
        }
   }

   if (isPressed("D") || isPressed("'")) {
        if(currentCam == "stairs" || currentCam == "backroom") {
            z += speed;
        }
        else {
            x += speed;
        }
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

    if(!music.isPlaying){
        music.play();
    }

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
    music.play();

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

function endGame(){
    document.getElementById("endGame").style.visibility = "visible";
}

//Player Input Related
function walk(x, z, delta){
    if(!position || controlLock){
        return;
    }
    position.x += x * delta;
    position.z += z * delta;

    playAudio(noises.walkingNoise);
    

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
    //specific camera angles for the more limited stairs and back room views if that far in game
    if(currentQuest==6){
        if (currentCam != "stairs"){
            changeCameraPosition("stairs");
        }
    }
    else if (currentQuest==7){
        if (currentCam != "backroom"){
            changeCameraPosition("backroom");
        }
    }
    else if(currentCam != "backTavern" && player.position.z <= 5){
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
                if(!controlLock && currentQuest==1){
                    startScene("bartender");
                }
                else if (!controlLock){
                    startScene("bartenderTwo");
                }
            }

            //patron
            if (obj.object.name == "patron"){
                if(!controlLock && currentQuest==2){
                    startScene("patron");
                }
                else if (!controlLock && currentQuest==3 && !keyFound){
                    startScene("patronNoKey");
                }
                else if (!controlLock && currentQuest==4 && keyFound){
                    startScene("patronTwo");
                }
                else {
                    startScene("patronIdle")
                }
            }

            //poster
            if (obj.object.name == "poster"){
                changeCameraPosition("poster");
            }

            //boxes
            //first chest behind stairs
            if (!controlLock && currentQuest==3){
                if (obj.object.name == "Cofre1_Cofre_2_0"){
                    startScene("chest1");
                }
                //back chest behind stairs
                if (obj.object.name == "Cofre_Cofre_1_0"){
                    startScene("chest2");
                    keyFound = true;
                    updateQuest();
                }
                //crate by front table
                if (obj.object.name == "Caja_Caja_1_0"){
                    startScene("crate2");
                }
                //crates by bottom right corner
                if (obj.object.name == "Caja4_Caja_4_0" || obj.object.name == "Caja2_Caja_2_0") {
                    startScene("crate2");
                }
            }

            //stairs
            if(!controlLock && currentQuest==5 && obj.object.name=="Escaleras_Escaleras1_0") {
                //teleport to top of stairs
                player.position.set(7, 9, -13);
                position = [7, 9, -13]
                changeCameraPosition("stairs");
                updateQuest();
            }
            
            //backroom door
            if(!controlLock && currentQuest==6 && obj.object.name=="door"){
                //teleport past the door, show the backroom, and start a scene
                backroom.visible = true;
                king.visible = true;
                tavern.visible = false;
                player.position.set(20, 11, -13);
                position = [20, 11, -13]
                changeCameraPosition("backroom");
                startScene("backroom");
            }
        }
    }
}

//Cutscene Related
function changeCameraPosition(key) {
    if(key == "player") {
        //check position to make sure the best shot is achieved
        //special shot in backroom
        if(currentQuest==6 || currentQuest==7){
            tavern.visible = true;
            camera.position.set(player.position.x, player.position.y + 3, player.position.z);
            camera.lookAt(player.position.x + 5, player.position.y + 1, player.position.z);
        }
        else if(player.position.z >= 0){
            camera.position.set(player.position.x - 3, player.position.y + 3, player.position.z - 4);
            camera.lookAt(player.position.x, player.position.y + 1, player.position.z - 1);
        }
        else {
            camera.position.set(player.position.x - 5, player.position.y + 3, player.position.z + 2);
            camera.lookAt(player.position.x, player.position.y + 1, player.position.z );
        }
        currentCam = key;

        doorWall.visible = true;
    }
    else{
        camera.position.set(cameraPositions[key]['pos'][0], cameraPositions[key]['pos'][1], cameraPositions[key]['pos'][2]);
        camera.lookAt(new THREE.Vector3(cameraPositions[key]['look'][0], cameraPositions[key]['look'][1], cameraPositions[key]['look'][2]));
        currentCam = key;
        doorWall.visible = false;
        if(currentQuest==6 || currentQuest==7){
            tavern.visible = false;
        }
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
        else if(shot["animation"]["name"] == "idle"){
            playerIdle.play();
        }
    }
    //if not player...
    else{
        let target = shot["animation"]["target"];
        mixers[target].stopAllAction();
        if(shot["animation"]["name"] == "select"){
            selects[target].play();
        }
        else if(shot["animation"]["name"] == "idle"){
            idles[target].play();
        }
    }

    if(shot["audio"]){
        playAudio(noises[shot["audio"]]);
    }
}

//called when the player presses space during a cutscene
function updateCutscene(){
    //go to the next line of dialogue 
    dialogueI++;
    //if this was the last line of dialogue in this shot, move to the next shot
    if(dialogueI >= cutscene[shotI]["dialogue"].length){
        shotI++;
        //if this was the last shot in the scene, end the scene
        if(shotI >= cutscene.length){
            if(cutscene[shotI-1]["endGame"]){
                endGame();
            }
            else{
                endScene();
            }
        }
        //if it wasn't, update camera and animation
        else{
            let shot = cutscene[shotI];
            if(cutscene[shotI]["audio"]){
                playAudio(noises[cutscene[shotI]["audio"]]);
            }

            changeCameraPosition(shot["cam"]);

            let dialogue = shot["dialogue"][dialogueI];
            updateDialogue(dialogue);

            if(shot["animation"]["target"] == "player"){
                playerMixer.stopAllAction();
                
                if(shot["animation"]["name"] == "select"){
                    playerSelect.play();
                }
                else if(shot["animation"]["name"] == "idle"){
                    playerIdle.play();
                }
            }
            //if not player...
            else{
                let target = shot["animation"]["target"];
                mixers[target].stopAllAction();
                if(shot["animation"]["name"] == "select"){
                    selects[target].play();
                }
                else if(shot["animation"]["name"] == "idle"){
                    idles[target].play();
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

//audio functions

function playAudio(sound) {
    if(sfx.buffer != sound){
        sfx.stop();
        sfx.setBuffer(sound);
        if(sound == noises["bartenderNoise"]){
            sfx.duration = 2;
            sfx.offset = 0.5;
        }
        else if (sound == noises["patronNoise"]){
            sfx.setVolume(0.7);
            sfx.offset = 0.5;
        }
        else{
            sfx.duration = 0.75;
            sfx.offset = 0;
        }
    }
    if(!sfx.isPlaying){
        sfx.play();
        console.log("audio playing: " + sound);
    }
}
