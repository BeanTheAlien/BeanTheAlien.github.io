import { Scene, Img, Local, ScreenUI, SceneUI, ButtonUI, TextUI, Color, PlayableCharacter, FloorObject, isCol, Entity, ImgUI, lerp, Character, Angle, chance } from "../../phantom2d.js";
// window.onerror = alert;
Img.config.set("root", "assets");
const scene = new Scene({ canvas: "boal", w: 1000, h: 1000 });

interface Stat {
    pwr: number;
    ws: number;
    jh: number;
    dol: number;
}
const stat: Stat = {
    pwr: 0,
    ws: 5,
    jh: 8,
    dol: 0
};
const plr = new PlayableCharacter({
    strength: 0.5, width: 20,
    height: 30, color: "green", y: 100
});
var dir = 1;
const invCool = 250;
// todo: add like lamps or something to the edges
const floor = new FloorObject({ x: -1000, y: scene.height - 50, height: 100, width: scene.width * 10, color: "red" });
var hasCtrl = true;
plr.binds(["w", () => {
    if(!hasCtrl) return;
    if(!plr.onGround) return;
    plr.jump(Math.max(stat.jh, 10));
}], ["a", () => {
    if(!hasCtrl) return;
    plr.moveX(-Math.min(stat.ws, 5));
    dir = -1;
}], ["d", () => {
    if(!hasCtrl) return;
    plr.moveX(Math.min(stat.ws, 5));
    dir = 1;
}], ["e", () => {
    if(!hasCtrl) return;
    // get the nearest interactable object and interact
    const i = inters.find(x => isCol(plr, x[0]));
    if(i) {
        i[1]();
    }
}], ["1", () => activate(1), invCool],
["2", () => activate(2), invCool],
["3", () => activate(3), invCool],
["4", () => activate(4), invCool],
["5", () => activate(5), invCool],
["6", () => activate(6), invCool],
["7", () => activate(7), invCool],
["8", () => activate(8), invCool],
["9", () => activate(9), invCool]);
function activate(index: number) {
    const x = inv[index - 1];
    if(x && invActive != x) invActive = x;
    else if(!x || invActive == x) invActive = null;
}
scene.add(floor);

type GameState = "menu" |
    "alley_outside_0" | "alley_outside_1" |
    "alley_inside_0" | "alley_inside_0b" | "alley_inside_1";
var state: GameState = "menu";

/**
 * Bounding box-handler pair.
 */
type Interactable = [Entity, () => void];
const inters: Interactable[] = [];

interface Inv {
    ico: Img;
    name: string;
    use: () => void;
}
const inv: Inv[] = [];

function load() {
    const l = Local.get("boal-save");
    if(l) Object.assign(stat, JSON.parse(l));
}
function save() {
    Local.set("boal-save", stat);
}

load();

const Theme = {
    /**
     * The accent color (bg).
     */
    accent: "#00385d",
    /**
     * Not the primary color, but to pop out from `accent`.
     */
    accentAlt: "#47c707",
    accentAltHover: "#379608",
    accentAltClick: "#225c05",
    /**
     * Accenting from the alt accent.
     */
    accentAltText: "#ff00e1",
    /**
     * Accenting from the accent.
     */
    accentText: "#00ffbb"
} as const;
var fadeScreen = false;
var fadeElapse = 0;
const fadeTime = 1250;
const screenFader = new SceneUI({
    scene, w: scene.width, h: scene.height, color: "#000f"
});
enum FadeDir {
    out = -1,
    idle = 0,
    in = 1
};
/**
 * Fade direction.
 * 
 * -1 = OUT
 * 
 * 0 = IDLE
 * 
 * 1 = IN
 */
var fadeDir = FadeDir.idle;
function fader(dir = FadeDir.in) {
    fadeDir = dir;
    fadeScreen = true;
    fadeElapse = performance.now();
    scene.addUI(screenFader);
    setTimeout(() => {
        scene.rmUI(screenFader);
        fadeScreen = false;
    }, fadeTime);
}
const mainUI = new ScreenUI(scene, new SceneUI({
    scene, w: scene.width, h: scene.height,
    color: Theme.accent
}), new TextUI({
    scene, tx: "BOAL: None Will Be Spared",
    font: "50px Haettenschweiler",
    x: scene.width / 2, y: 200,
    color: Theme.accentText
}), new ButtonUI({
    scene, w: 200, h: 75,
    styles: {
        idle: Theme.accentAlt,
        hover: Theme.accentAltHover,
        click: Theme.accentAltClick
    },
    x: scene.width / 2 - 100,
    y: scene.height - 400 - 75 / 2,
    click: () => {
        mainUI.hide();
        scene.addUI(taskList, tasksHead, tasksBoundBox);
        state = "alley_outside_0";
        fader();
        tasks.push("Find a way in");
        rfTTUI();
    }
}), new TextUI({
    scene, x: scene.width / 2,
    y: scene.height - 400,
    font: "25px Haettenschweiler",
    color: Theme.accentAltText,
    tx: "PLAY"
}), new ButtonUI({
    scene, w: 200, h: 75,
    x: scene.width / 2 - 100,
    y: scene.height - 300 - 75 / 2,
    styles: {
        idle: Theme.accentAlt,
        hover: Theme.accentAltHover,
        click: Theme.accentAltClick
    }
}), new TextUI({
    scene, x: scene.width / 2,
    y: scene.height - 300,
    font: "25px Haettenschweiler",
    color: Theme.accentAltText,
    tx: "DELETE SAVE"
}));
mainUI.show();
const shopUI = new ScreenUI(scene);
scene.baseline = "middle";
scene.align = "center";

const tasks: string[] = [];
const tasksTUI: TextUI[] = [];
const tasksFont = "25px \"Segoe Print\"";
// complete tasks list (default open)
const taskList = new SceneUI({
    scene, x: 50, y: 50,
    w: 150, h: 150, color: "#e0c397d9"
});
// header for the tasks list
const tasksHead = new TextUI({
    scene, x: 50 + 150 / 2, y: 70,
    color: "#000", tx: "Tasks",
    font: tasksFont
});
// bounding box for the taskList
const tasksBoundBox = new ButtonUI({
    scene, x: 50, y: 50,
    w: 150, h: 150,
    color: Color.invis,
    click: toggleTasksSize
});
var taskDisp: "full" | "collapse" = "full";
function toggleTasksSize() {
    const n = taskDisp == "full" ? 40 : 150;
    taskDisp = taskDisp == "full" ? "collapse" : "full";
    taskList.height = n;
    tasksBoundBox.height = n;
    scene[taskDisp == "full" ? "addUIIfNotHas" : "rmUI"](...tasksTUI);
}
function rfTTUI() {
    scene.rmUI(...tasksTUI);
    tasksTUI.splice(0, tasksTUI.length);
    const sp = 15;
    tasksTUI.push(...tasks.map((x, i) => new TextUI({
        scene, tx: x, x: 50 + 150 / 2, y: 100 + sp * i,
        color: "#000", font: `15px "Segoe Print"`
    })));
    scene.addUI(...tasksTUI);
}
const invRend: SceneUI[] = [];
var invActive: Inv | null = null;
function rfIRUI() {
    scene.rmUI(...invRend);
    invRend.splice(0, invRend.length);
    const offx = 50;
    inv.forEach((v, i) => {
        const w = 65;
        const h = 65;
        const x = scene.width - offx - w - (w + 10) * i;
        const y = 50;
        invRend.push(new SceneUI({
            scene,
            rend: () => {
                scene.ctx.save();
                scene.ctx.lineWidth = 5;
                scene.rects(x, y, w, h, invActive == v ? "#006d0f" : "#a1a1a1");
                scene.ctx.restore();
            },
            color: Color.invis
        }), new ImgUI({
            scene, img: v.ico,
            x: x - w / 256, y,
            w, h
        }), new ButtonUI({
            scene, x, y, w, h,
            color: Color.invis,
            click: () => activate(i + 1)
        }));
    });
    scene.addUI(...invRend);
}
const willyUnlit = new Img("willy-ext-unlit.png");
const willyLit = new Img("willy-ext-lit.png");
const willyExt = new Entity({
    x: 50, y: floor.y - 200,
    width: 450, height: 200,
    color: Color.invis
});
const willyDoorBB = new Entity({
    x: 450 / 2 + 15, width: 80,
    height: 90, color: Color.invis,
    y: floor.y - 90
});
const willyBreaker = new Entity({
    x: 65, y: floor.y - 45, color: "#9b9b9b",
    width: 20, height: 35
});
const ballRackFull = new Img("rack-full.png");
const ballRackOne = new Img("rack-one.png");
const ballImg = new Img("ball.png");
const summonedBalls: { entity: Entity; sprite: ImgUI }[] = [];
const rackBB = new Entity({
    x: 35, y: floor.y - 50, color: Color.invis,
    width: 75, height: 65
});
const pinImg = new Img("pin.png");
var doEncount = false;
var didScare = false;
var encountElapse = 0;
var encountStartGoff = 0;
var encountTargetGoff = 0;
var encounterPin: ImgUI | null = null;
var encounterPinWorldX = 0;
var encounterPinWorldY = 0;
const encountDelay = 1500;
const encountTime = 2500;
const pinWidth = 45;
const pinHeight = 100;
interface PinOpts {
    x: number;
    y: number;
    hp: number;
    val: number;
    w?: number;
    h?: number;
}
class BasePin extends Entity {
    constructor(o: PinOpts) {
        super({
            width: o.w ?? pinWidth, height: o.h ?? pinHeight,
            x: o.x, y: o.y, color: Color.invis,
            render: () => {
                scene.img(pinImg, this.x, this.y, this.width, this.height);
            }
        });
        this.use("health", { hp: o.hp, onDie: () => {
            stat.dol += o.val;
            scene.rm(this);
        } });
    }
}
class Pin extends BasePin {
    constructor(x: number, y: number) {
        super({
            x,y, hp: 3, val: 1
        });
    }
}
class BigPin extends BasePin {
    constructor(x: number, y: number) {
        super({
            x,y, hp: 10, val: 3,
            w: giantPinWidth,
            h: giantPinHeight
        });
    }
}
const pinOffscreenPadding = 60;
const giantPinWidth = pinWidth * 5;
const giantPinHeight = pinHeight * 5;
const giantPinSprite = new ImgUI({
    scene, img: pinImg, x: 0, y: 0,
    w: giantPinWidth, h: giantPinHeight
});
var icameFromEncount = false;
function createBall(iv: number) {
    const size = 30;
    const x = dir > 0 ? plr.x + plr.width : plr.x - size;
    const y = plr.y + (plr.height - size) / 2;
    let hasOwn = false;
    const ball = new Entity({
        color: Color.invis,
        x, y, width: size, height: size,
        upd: () => {
            if(ball.comp("enhancedphys").vx <= 0.05 && !hasOwn) {
                setTimeout(() => {
                    scene.rm(ball);
                    scene.rmUI(sprite);
                    summonedBalls.splice(summonedBalls.findIndex(x => x.entity == ball), 1);
                }, 1500);
                hasOwn = true;
            }
        }
    });
    ball.use("enhancedphys", { scene, vx: iv, fric: 0.99 });
    const sprite = new ImgUI({
        scene, img: ballImg,
        x: x + scene.goff.x, y: y + scene.goff.y,
        w: size, h: size
    });
    scene.add(ball);
    scene.addUI(sprite);
    summonedBalls.push({ entity: ball, sprite });
}
const rackInteraction: Interactable = [rackBB, () => {
    if(state == "alley_inside_0b") return;
    state = "alley_inside_0b";
    const item: Inv = {
        name: "Bowling Ball",
        ico: ballImg,
        use: () => {
            createBall(Math.sign(dir) * 3.5);
        }
    };
    inv.push(item);
    if(invActive == null) invActive = item;
    rfIRUI();
    tasks[0] = "Turn on the lights";
    rfTTUI();
    const lights: Interactable = [lightsBB, () => {
        inters.splice(inters.indexOf(lights), 1);
        hasCtrl = false;
        tasks[0] = "...";
        rfTTUI();
        const playerCenterX = plr.x + plr.width / 2;
        const pinCenterX = playerCenterX + dir * (scene.width / 2 + pinOffscreenPadding);
        encounterPinWorldX = pinCenterX - pinWidth / 2;
        encounterPinWorldY = floor.y - pinHeight;
        encountTargetGoff = scene.width / 2 - pinCenterX - 250;
        encounterPin = new ImgUI({
            scene, img: pinImg,
            x: encounterPinWorldX + scene.goff.x,
            y: encounterPinWorldY + scene.goff.y,
            w: pinWidth, h: pinHeight
        });
        scene.addUI(encounterPin);
        setTimeout(() => {
            encountStartGoff = scene.width / 2 - plr.x - plr.width / 2;
            state = "alley_inside_1";
            doEncount = true;
            encountElapse = performance.now();
        }, encountDelay);
    }];
    inters.push(lights);
    inters.splice(inters.indexOf(rackInteraction), 1);
}];
const lightsBB = new Entity({
    width: 20, height: 20,
    color: "#dbdbdb",
    x: -65, y: scene.height - 90
});
const doorInner = new Entity({
    width: willyDoorBB.width, height: willyDoorBB.height,
    x: 450, y: willyDoorBB.y,
    color: "#b6b6b6"
});
const doorInnerIC: Interactable = [doorInner, () => {
    if(icameFromEncount) {
        hasCtrl = false;
        giantFrickinPin.x = plr.x + plr.width / 2 - giantFrickinPin.width / 2;
        scene.addUI(giantPinSprite);
        scene.add(giantFrickinPin);
        return;
    }
    if(tasks[1] == "Locked. Find a key.") return;
    tasks.push("Locked. Find a key.");
    rfTTUI();
}];
inters.push([willyDoorBB, () => {
    if(state == "alley_outside_1") {
        // go inside
        scene.rm(willyBreaker, willyDoorBB);
        inters.splice(0, inters.length, rackInteraction, doorInnerIC);
        state = "alley_inside_0";
        fader();
        scene.add(rackBB);
        scene.items.splice(scene.idxOf(plr) - 1, 0, lightsBB, doorInner);
        tasks[0] = "Grab a ball";
        rfTTUI();
    } else {
        tasks[0] = "Turn the power on";
        rfTTUI();
    }
}], [willyBreaker, () => {
    if(state == "alley_outside_0") {
        state = "alley_outside_1";
    }
}]);
scene.add(willyDoorBB, willyBreaker, willyExt);
var giantPinBloodFxPlayed = false;
const giantFrickinPin = new Character({
    strength: 5,
    y: -300,
    width: giantPinWidth,
    height: giantPinHeight,
    color: Color.invis,
    collide: (e) => {
        if(e == plr && !giantPinBloodFxPlayed) {
            giantPinBloodFxPlayed = true;
            // blood particle
            const bloodParticle = new Entity({
                x: plr.x + plr.width / 2 - 2.5,
                y: plr.y + plr.height / 2 - 2.5,
                // for debugging
                // change color
                width: 5, height: 5, color: "#1bb8db"
            });
            const fab = bloodParticle.preset();
            for(let i = 0; i < 50; i++) {
                const particle = Entity.from(fab);
                particle.unuse("enhancedphys");
                const physics = particle.use("enhancedphys", { scene });
                // random angle from 45+-45 (or 135+-45)
                // todo: log output
                // todo: change to svroff in P4 (Scaled R-off Vector)
                const v = Angle.toVector(Angle.roff(Angle.rad(chance(50) ? 45 : 135), 45));
                // use the native scale method
                v.scale(20);
                physics.addForceX(v.x);
                physics.addForceY(v.y);
                scene.add(particle);
                // temp comment out
                // for debugging
                // setTimeout(() => scene.rm(particle), 1000);
            }
            setTimeout(() => {
                const boal = new TextUI({
                    scene, tx: "BOAL",
                    x: scene.width / 2,
                    y: scene.height / 2 - 300,
                    font: "45px Haettenschweiler",
                    color: "white"
                });
                scene.addUI(boal);
                setTimeout(() => {
                    const none = new TextUI({
                        scene, tx: "None Will Be Spared",
                        x: scene.width / 2,
                        y: scene.height / 2 - 250,
                        font: "38px Haettenschweiler",
                        color: "white"
                    });
                    scene.addUI(none);
                    setTimeout(() => fader(FadeDir.out), 2000);
                    setTimeout(() => {
                        scene.rmUI(boal, none);
                    }, fadeTime + 2000);
                }, 1000);
            }, 3000);
        }
    }
});
function ggoffx() {
    return scene.width / 2 - plr.x - plr.width / 2;
}

// add player to the top layer
scene.add(plr);

scene.on("click", () => {
    if(!hasCtrl) return;
    invActive?.use();
});

scene.start(() => {
    if(fadeScreen) {
        const t = Math.min((performance.now() - fadeElapse) / fadeTime, 1);
        const c0 = "#000f";
        const c1 = "#0000";
        screenFader.color = "#" + Color.lerp(fadeDir == FadeDir.in ? c0 : c1, fadeDir == FadeDir.in ? c1 : c0, t).toHex();
    }
    plr.onGround = isCol(plr, floor);
    if(!doEncount) scene.goff.x = ggoffx();
    else {
        const progress = Math.min((performance.now() - encountElapse) / encountTime, 1);
        scene.goff.x = lerp(encountStartGoff, encountTargetGoff, progress);
        if(progress >= 1 && !didScare) {
            didScare = true;
            plr.jump(10);
            plr.moveX(7.5);
            tasks[0] = "RUN!!!";
            rfTTUI();
            hasCtrl = true;
            icameFromEncount = true;
            setTimeout(() => {
                doEncount = false;
            }, 500);
        }
    }
    if(encounterPin) {
        encounterPin.x = encounterPinWorldX + scene.goff.x;
        encounterPin.y = encounterPinWorldY + scene.goff.y;
    }
    if(scene.items.includes(giantFrickinPin)) {
        giantFrickinPin.onGround = isCol(giantFrickinPin, floor);
        giantPinSprite.x = giantFrickinPin.x + scene.goff.x;
        giantPinSprite.y = giantFrickinPin.y + scene.goff.y;
    }
    summonedBalls.forEach(({ entity, sprite }) => {
        sprite.x = entity.x + scene.goff.x;
        sprite.y = entity.y + scene.goff.y;
    });
    if(state == "alley_outside_0" || state == "alley_outside_1") {
        scene.img(state == "alley_outside_0" ? willyUnlit : willyLit, 50 + scene.goff.x, floor.y - 250 + scene.goff.y, 450, 250);
    } else if(state == "alley_inside_0" || state == "alley_inside_0b" || state == "alley_inside_1") {
        scene.img(state == "alley_inside_0" ? ballRackFull : ballRackOne, rackBB.x + scene.goff.x, rackBB.y + scene.goff.y, rackBB.width, rackBB.height);
    }
});