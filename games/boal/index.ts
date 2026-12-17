import { Scene, Img, Local, ScreenUI, SceneUI, ButtonUI, TextUI, Color, PlayableCharacter, FloorObject, isCol, Entity } from "../../phantom2d.js";
window.onerror = alert;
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
    strength: 0.5, width: 10,
    height: 15, color: "green", y: 100
});
// todo: add like lamps or something to the edges
const floor = new FloorObject({ y: scene.height - 50, height: 100, width: scene.width * 10, color: "red" });
plr.binds(["w", () => {
    if(!plr.onGround) return;
    plr.jump(Math.max(stat.jh, 10));
}], ["a", () => {
    plr.moveX(-Math.min(stat.ws, 5));
}], ["d", () => {
    plr.moveX(Math.min(stat.ws, 5));
}], ["e", () => {
    // get the nearest interactable object and interact
    const i = inters.find(x => isCol(plr, x[0]));
    if(i) {
        i[1]();
    }
}]);
scene.add(plr, floor);

type GameState = "menu" |
    "alley_outside_0" | "alley_outside_1" |
    "alley_inside_0" | "alley_inside_0b";
var state: GameState = "menu";

/**
 * Bounding box-handler pairs.
 */
type Interactable = [Entity, () => void][];
const inters: Interactable = [];

interface Inv {
    ico: Img;
    name: string;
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
const fadeTime = 3000;
const screenFader = new SceneUI({
    scene, w: scene.width, h: scene.height, color: "#000f"
});
function fader() {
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
        setTimeout(() => {
            tasks.push("Find a way in");
            rfTTUI();
        }, fadeTime);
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
    x: 65, y: floor.y - 100, color: "#9b9b9b",
    width: 20, height: 35
});
const ballRackFull = new Img("rack-full.png");
const ballRackOne = new Img("rack-one.png");
const rackBB = new Entity({
    x: 35, y: floor.y - 50, color: Color.invis,
    width: 35, height: 50
});
inters.push([willyDoorBB, () => {
    if(state == "alley_outside_1") {
        // go inside
        scene.rm(willyBreaker, willyDoorBB);
        state = "alley_inside_0";
        fader();
    } else {
        tasks[0] = "Turn the power on";
        rfTTUI();
    }
}], [willyBreaker, () => {
    if(state == "alley_outside_0") {
        state = "alley_outside_1";
    }
}], [rackBB, () => {
    if(state == "alley_inside_0b") return;
    state = "alley_inside_0b";
    inv.push({
        name: "Bowling Ball",
        ico: new Img("ball.png")
    });
}]);
scene.add(willyDoorBB, willyBreaker, rackBB, willyExt);

scene.start(() => {
    if(fadeScreen) {
        const t = Math.min((performance.now() - fadeElapse) / fadeTime, 1);
        screenFader.color = "#" + Color.lerp("#000f", "#0000", t).toHex();
    }
    plr.onGround = isCol(plr, floor);
    scene.goff.x = scene.width / 2 - plr.x - plr.width / 2;
    if(state == "alley_outside_0" || state == "alley_outside_1") {
        scene.img(state == "alley_outside_0" ? willyUnlit : willyLit, 50 + scene.goff.x, floor.y - 250 + scene.goff.y, 450, 250);
    } else if(state == "alley_inside_0" || state == "alley_inside_0b") {
        scene.img(state == "alley_inside_0" ? ballRackFull : ballRackOne, rackBB.x, rackBB.y, rackBB.width, rackBB.height);
    }
});