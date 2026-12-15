import { Scene, Img, Local, ScreenUI, SceneUI, ButtonUI, TextUI, Color, PlayableCharacter } from "../../phantom2d.js";
Img.config.set("root", "assets");
const scene = new Scene({ canvas: "boal", w: 1000, h: 1000 });

interface Stat {
    pwr: number;
    ws: number;
    jh: number;
}
const stat: Stat = {
    pwr: 0,
    ws: 1.5,
    jh: 3.5
};
const plr = new PlayableCharacter({
    strength: 1.5
});
const phys = plr.use("enhancedphys");
plr.binds(["w", () => {
    phys.addForceY(stat.jh);
}], ["a", () => {
    phys.addForceX(-stat.ws);
}], ["d", () => {
    phys.addForceX(stat.ws);
}]);

var GlobalState: "menu" | "alley_outside_0" = "menu";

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
    /**
     * Accenting from the alt accent.
     */
    accentAltText: "#ff00e1",
    /**
     * Accenting from the accent.
     */
    accentText: "#00ffbb"
} as const;
const mainUI = new ScreenUI(scene, new SceneUI({
    scene, w: scene.width, h: scene.height,
    color: Theme.accent
}), new TextUI({
    scene, tx: "BOAL: None Will Be Spared",
    font: "bold 15px Haettenschweiler",
    x: scene.width / 2, y: 100,
    color: Theme.accentText
}), new ButtonUI({
    scene, w: 200, h: 75,
    color: Theme.accentAlt,
    x: scene.width / 2 - 100,
    y: scene.height - 200 - 75 / 2,
    click: () => {
        mainUI.hide();
        GlobalState = "alley_outside_0";
        setTimeout(() => {
            tasks.push("Find a way in");
            rfTTUI();
        }, 2500);
    }
}), new TextUI({
    scene, x: scene.width / 2,
    y: scene.height - 200,
    font: "12px Haettenschweiler",
    color: Theme.accentAltText,
    tx: "PLAY"
}), new ButtonUI({
    scene, w: 200, h: 75,
    color: Theme.accentAlt,
    x: scene.width / 2 - 100,
    y: scene.height - 100 - 75 / 2
}), new TextUI({
    scene, x: scene.width / 2,
    y: scene.height - 100,
    font: "12px Haettenschweiler",
    color: Theme.accentAltText,
    tx: "DELETE SAVE"
}));
mainUI.show();
scene.baseline = "middle";
scene.align = "center";

const tasks: string[] = [];
const tasksTUI: TextUI[] = [];
const tasksFont = "13px \"Segoe Print\"";
// complete tasks list (default open)
const taskList = new SceneUI({
    scene, x: 50, y: 50,
    w: 150, h: 150, color: "#e0c397d9"
});
// header for the tasks list
const tasksHead = new TextUI({
    scene, x: 50, y: 55,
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
scene.addUI(taskList, tasksHead, tasksBoundBox);
function toggleTasksSize() {
    const n = taskDisp == "full" ? 25 : 150;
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
        scene, tx: x, x: 50, y: sp * i,
        color: "#000", font: tasksFont
    })));
    scene.addUI(...tasksTUI);
}

scene.start(() => {
    //
});