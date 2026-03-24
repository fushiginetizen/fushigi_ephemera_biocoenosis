//// Imports
import { script } from './pfaffian_anamnesis_eutaxy_dialogue.js';
import { eidola } from '../eidola_ontology.js';

//// Obtain DOM Elements
const body = document.body;
const stage = document.getElementById("stage");
const startScreen = document.getElementById("startScreen");
const portraitImg = document.getElementById("portraitImg");
const strife1 = document.getElementById("strife1");
const strife1_img = document.querySelector(".strife1_img");
const salt1 = document.getElementById("salt1");
const salt1_fig1_img = document.querySelector(".salt1_fig1_img");
const salt1_fig2_img = document.querySelector(".salt1_fig2_img");
const salt1_fig2 = document.querySelector(".salt1_fig2");
const scene = document.getElementById("scene");
const dialogueAura = document.getElementById("dialogueAura");
const ariaReader = document.getElementById("ariaReader");

//// Make DOM Elements
const audioCache = {};

//// Arrange Initial Settings
let currentIndex = 0;
let isLocked = false;
let activeDbNum = 1;

//// Event Listeners
document.addEventListener("click", advanceTimeline);
document.addEventListener("keydown", advanceTimeline);

//// Preload Assets
async function preloadAssets() {
    console.log("Preloading assets...");
    for (const key in eidola) {
        const character = eidola[key];
        const img = new Image();
        img.src = character.portrait;
        const voiceSrc = character.txtVoice || character.txtSound;
        if (voiceSrc && typeof Howl !== 'undefined') {
            audioCache[key] = new Howl({ src: [voiceSrc], volume: 0.3 });
        }
    }
    const sceneImages =[
        'backend/assets/collections/pfaffian_anamnesis_eutaxy/problem_intro.png', 
        'backend/assets/collections/pfaffian_anamnesis_eutaxy/3suite_mobius.gif',
        'backend/assets/collections/pfaffian_anamnesis_eutaxy/polytropic.png',
        'backend/assets/collections/pfaffian_anamnesis_eutaxy/miniPCA_air.webm',
    ];
    for (let src of sceneImages) {
        const img = new Image();
        img.src = src;
    }

    console.log("Preloading complete.");
    isLocked = false; 
    document.querySelector(".pressStart").innerText = "Press any key to begin.";
    document.querySelector(".pressStart").classList.add("blink_trigger"); 
}
preloadAssets();

//// End of portion, "Over!"
function unlockEngine() {
    isLocked = false;
    console.log("Engine unlocked. Ready for next click.");
}



//// Timeline engine
async function advanceTimeline() {
    if (isLocked) return; 
    if (currentIndex >= script.length) return; 

    isLocked = true; // Locked!
    const step = script[currentIndex];

    /// Execute the Scene
    if (step.type === "sequence") {
        await runSequence(step.name);
    } 
    else if (step.type === "text") {
        if (step.event) await triggerEvent(step.event, false);
        await playDialogue(step);
    } 
    else if (step.type === "event") {
        await triggerEvent(step.name, true);
    }

    currentIndex++;
}



//// === SPECIFIC LAYER & BACKGROUND LOGIC ===
function setWindowAura(windowElement, layer) {
    let color = "transparent";
    if (layer === "superconscious") color = "rgba(19, 54, 124, 0.8)"; 
    if (layer === "conscious") color = "rgba(145, 53, 190, 0.8)";      
    if (layer === "subconscious") color = "rgba(58, 10, 10, 0.8)";   
    
    if (windowElement) {
        windowElement.style.setProperty('--aura-color', color);
        windowElement.classList.add('bg-visible');
    }
}



//// === Sequence list!!! ===
async function runSequence(name) {
    if (name === "introSequence") {
        startScreen.classList.add("fade-out");
        await sleep(2000);

        startScreen.style.display = "none";
        body.style.backgroundColor = "#16161D";
        scene.style.opacity = "1";
        strife1.style.opacity = "1";
        await sleep(1000);

        strife1.classList.add("centerFocus");
        setWindowAura(strife1, "superconscious");
        strife1.style.setProperty('--aura-width', '2200px');
        strife1.style.setProperty('--aura-height', '850px');
        await sleep(1500);

        strife1_img.classList.add("img_visible");
        strife1_img.src = "backend/assets/collections/pfaffian_anamnesis_eutaxy/problem_intro.png";
        await sleep(1500);

        strife1_img.classList.add("img_clear_ish");
        await sleep(750);
        strife1_img.classList.add("img_clear_all");

        unlockEngine();
    }
}



//// === DIALOGUE & TYPEWRITER LOGIC ===
async function playDialogue(step) {
    const characterKey = step.speaker.toLowerCase();
    const characterData = eidola[characterKey];

    const newBox = document.getElementById(`db${activeDbNum}`);
    const oldBox = document.getElementById(`db${activeDbNum === 1 ? 2 : 1}`);

    const nameEl = newBox.querySelector('.db-name');
    nameEl.innerText = characterData.name;
    nameEl.style.fontFamily = characterData.font || "monospace";
    if (characterData.nameSize) nameEl.style.fontSize = characterData.nameSize;

    newBox.querySelector('.portraitImg').src = characterData.portrait;
    
    const textElement = newBox.querySelector('.db-text');
    textElement.innerHTML = ""; 
    textElement.style.fontFamily = characterData.font || "monospace";
    if (characterData.textSize) textElement.style.fontSize = characterData.textSize;

    const voice = audioCache[characterKey];

    if (oldBox.classList.contains('db-active')) {
        oldBox.classList.remove('db-active');
        oldBox.classList.add('db-above');
    }

    newBox.style.transition = 'none'; 
    newBox.classList.remove('db-above', 'db-active');
    newBox.classList.add('db-below');
    
    void newBox.offsetWidth; 

    newBox.style.transition = ''; 
    newBox.classList.remove('db-below');
    newBox.classList.add('db-active');

    await sleep(1200);

    const textChunks = Array.isArray(step.text) ? step.text : [step.text];
    let fullTextForReader = ""; 

    if (step.layer) {
        setWindowAura(dialogueAura, step.layer);
        dialogueAura.style.setProperty('--aura-width', '2000px');
        dialogueAura.style.setProperty('--aura-height', '600px');
    }

    async function typeString(str, targetEl) {
        for (let char of str) {
            targetEl.innerHTML += char;
            if (voice && char.trim() !== "") {
                voice.rate(0.85 + Math.random() * 0.3); 
                voice.play();
            }
            let pause = 35; 
            if (['.', '!', '?', ';'].includes(char)) pause = 300; 
            else if ([',', '-', ':'].includes(char)) pause = 150; 
            await sleep(pause);
        }
    }
    
    for (let chunk of textChunks) {
        if (typeof chunk === "string") {
            fullTextForReader += chunk;
            await typeString(chunk, textElement);
        } else {
            fullTextForReader += chunk.string;
            const spanId = "hl_" + Math.random().toString(36).substr(2, 9);
            textElement.innerHTML += `<span id="${spanId}" class="${chunk.highlight ? 'highlight-word' : ''}"></span>`;
            
            const spanElement = document.getElementById(spanId);
            await typeString(chunk.string, spanElement);
            
            if (chunk.trigger) {
                triggerEvent(chunk.trigger, false); 
            }
        }
    }
    
    if (ariaReader) ariaReader.innerText = `${characterData.name} says: ${fullTextForReader}`;
    
    activeDbNum = activeDbNum === 1 ? 2 : 1;
    unlockEngine(); 
}



//// --- VISUAL EVENT LOGIC ---
async function triggerEvent(eventName, isStandalone = true) {
    /// Start Scene
    if (eventName === "startScene") {
        startScreen.classList.add("fade-out");
        scene.style.opacity = "1";
        scene.style.pointerEvents = "auto";
        await sleep(1000);
    }

    /// Dialogue Exists
    if (eventName === "dialogue_exists") {
        if (strife1) {
            strife1.classList.remove("centerFocus");
            strife1.classList.add("dialogueDrop_moveStrife1");
            setWindowAura(dialogueAura, "conscious");
            dialogueAura.style.setProperty('--aura-width', '3000px');
            dialogueAura.style.setProperty('--aura-height', '600px');
            await sleep(1200);
        }
    }
    
    /// Spawn Salt Visual
    if (eventName === "spawnSaltVisual") {
        strife1.classList.remove("dialogueDrop_moveStrife1");
        strife1.classList.add("salt1Entry");
        await sleep(1000);

        salt1.classList.remove("hidden");
        salt1.classList.add("salt1Entry");
        setWindowAura(salt1, "conscious");
        salt1.style.setProperty('--aura-width', '1000px');
        salt1.style.setProperty('--aura-height', '1000px');
        await sleep(750)
        salt1.style.opacity = "1";
        await sleep(2000)
    }

    /// Salt Show Air
    if (eventName === "salt_show_air") {
        salt1_fig1_img.src = "backend/assets/collections/pfaffian_anamnesis_eutaxy/3suite_mobius.gif";
        salt1_fig1_img.classList.remove("pop-in");
        void salt1_fig1_img.offsetWidth;
        salt1_fig1_img.classList.add("pop-in");
    }

    /// Salt Show Polytropic Process
    if (eventName === "salt_show_polytropicProcess") {
        salt1_fig2_img.src = "backend/assets/collections/pfaffian_anamnesis_eutaxy/polytropic.png";
        salt1_fig2_img.classList.remove("pop-in");
        void salt1_fig2_img.offsetWidth;
        salt1_fig2_img.classList.add("pop-in");
    }

    /// Salt Show Piston Cylinder
    if (eventName === "salt_show_pistonCylinder") {
        salt1_fig2.src = "backend/assets/collections/pfaffian_anamnesis_eutaxy/miniPCA_air.webm";
        salt1_fig2.classList.remove("pop-in");
        void salt1_fig2.offsetWidth;
        salt1_fig2.classList.add("pop-in");
    }

    /// Very Important End Coding Here.
    if (isStandalone) {
        unlockEngine();
    }
}



//// Utility function for pausing
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}