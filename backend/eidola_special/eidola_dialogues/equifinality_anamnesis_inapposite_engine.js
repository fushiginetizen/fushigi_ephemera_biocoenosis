import { script } from './equifinality_anamnesis_inapposite_dialogue.js';
import { eidola } from '../eidola_ontology.js'; // Adjust path if needed

//// Obtain DOM Elements
const body = document.body;
const stage = document.getElementById("stage");
const startScreen = document.getElementById("startScreen");
const scene = document.getElementById("scene");
const dialogueAura = document.getElementById("dialogueAura");
const ariaReader = document.getElementById("ariaReader");
// Specific Scene Actors
const actor1 = document.getElementById("actor1");
const actor1_img = document.querySelector(".actor1_img");
const actor2 = document.getElementById("actor2");
const problem_statement = document.getElementById("problem_statement");
const actor3 = document.getElementById("actor3");
const actor3_video = document.getElementById("actor3_video");

//// Make DOM Elements
const audioCache = {};
let currentIndex = 0;
let isLocked = false;
let activeDbNum = 1;

document.addEventListener("click", advanceTimeline);
document.addEventListener("keydown", advanceTimeline);

//// Preload Assets
async function preloadAssets() {
    console.log("Preloading assets...");
    
    // 1. Preload character portraits and audio
    for (const key in eidola) {
        const character = eidola[key];
        new Image().src = character.portrait;
        const voiceSrc = character.txtVoice || character.txtSound;
        if (voiceSrc && typeof Howl !== 'undefined') {
            audioCache[key] = new Howl({ src: [voiceSrc], volume: 0.3 });
        }
    }
    
    // 2. Separate Images and Videos
    const sceneImages = [
        'backend/assets/collections/your_new_scene/intro_image.png',
    ];
    const sceneVideos = [
        'backend/assets/collections/equifinality_anamnesis_inapposite/salt_falseProblem_p1_v1.webm',
        'backend/assets/collections/equifinality_anamnesis_inapposite/salt_falseProblem_p2_v1.webm',
    ];

    // Preload Images
    for (let src of sceneImages) {
        new Image().src = src;
    }

    // Preload Videos (Using the 'link' rel=preload method)
    for (let src of sceneVideos) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'video';
        link.href = src;
        document.head.appendChild(link);
    }

    console.log("Preloading complete.");
    isLocked = false; 
    document.querySelector(".pressStart").innerText = "Press any key to begin.";
    document.querySelector(".pressStart").classList.add("blink_trigger"); 
}
preloadAssets();

function unlockEngine() {
    isLocked = false;
}

//// Timeline engine
async function advanceTimeline() {
    if (isLocked) return; 
    if (currentIndex >= script.length) return; 

    isLocked = true; 
    const step = script[currentIndex];

    if (step.type === "sequence") await runSequence(step.name);
    else if (step.type === "text") {
        if (step.event) await triggerEvent(step.event, false);
        await playDialogue(step);
    } 
    else if (step.type === "event") await triggerEvent(step.name, true);

    currentIndex++;
}

//// AURA LOGIC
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

//// === DIALOGUE & TYPEWRITER LOGIC ===
async function playDialogue(step) {
    const characterData = eidola[step.speaker.toLowerCase()];
    const newBox = document.getElementById(`db${activeDbNum}`);
    const oldBox = document.getElementById(`db${activeDbNum === 1 ? 2 : 1}`);
    const nameEl = newBox.querySelector('.db-name');
    const textElement = newBox.querySelector('.db-text');
    const voice = audioCache[step.speaker.toLowerCase()];

    nameEl.innerText = characterData.name;
    nameEl.style.fontFamily = characterData.font || "monospace";
    if (characterData.nameSize) nameEl.style.fontSize = characterData.nameSize;
    newBox.querySelector('.portraitImg').src = characterData.portrait;
    
    textElement.innerHTML = ""; 
    textElement.style.fontFamily = characterData.font || "monospace";
    if (characterData.textSize) textElement.style.fontSize = characterData.textSize;

    if (oldBox.classList.contains('db-active')) {
        oldBox.classList.remove('db-active'); oldBox.classList.add('db-above');
    }

    newBox.style.transition = 'none'; 
    newBox.classList.remove('db-above', 'db-active'); newBox.classList.add('db-below');
    void newBox.offsetWidth; 
    newBox.style.transition = ''; 
    newBox.classList.remove('db-below'); newBox.classList.add('db-active');

    await sleep(1200);

    const textChunks = Array.isArray(step.text) ? step.text : [step.text];
    let fullTextForReader = ""; 

    if (step.layer) {
        setWindowAura(dialogueAura, step.layer);
        dialogueAura.style.setProperty('--aura-width', '1500px');
        dialogueAura.style.setProperty('--aura-height', '400px');
    }

    async function typeString(str, targetEl, customSpeed) {
        for (let char of str) {
            targetEl.innerHTML += char;
            if (voice && char.trim() !== "") {
                voice.rate(0.85 + Math.random() * 0.3); voice.play();
            }
            let pause = customSpeed || 50; 
            if (!customSpeed && ['.', '!', '?', ';'].includes(char)) pause = 300; 
            else if (!customSpeed &&[',', '-', ':'].includes(char)) pause = 150; 
            await sleep(pause);
        }
    }
    
    for (let chunk of textChunks) {
        if (typeof chunk === "string") {
            fullTextForReader += chunk; await typeString(chunk, textElement, null);
        } else {
            fullTextForReader += chunk.string;
            const spanId = "hl_" + Math.random().toString(36).substr(2, 9);
            textElement.innerHTML += `<span id="${spanId}" class="${chunk.highlight ? 'highlight-word' : ''}"></span>`;
            await typeString(chunk.string, document.getElementById(spanId), chunk.speed);
            if (chunk.trigger) triggerEvent(chunk.trigger, false); 
        }
    }
    
    if (ariaReader) ariaReader.innerText = `${characterData.name} says: ${fullTextForReader}`;
    activeDbNum = activeDbNum === 1 ? 2 : 1;
    unlockEngine(); 
}

//// === CHOREOGRAPHY ===
async function runSequence(name) {
    if (name === "name1") {
        await sleep(2000);
        scene.style.opacity = "1";
        actor1.style.opacity = "1";
        unlockEngine();
    }
    if (name === "name2") {
        startScreen.classList.add("fade-out");
        await sleep(2000);
        startScreen.style.display = "none";
        body.style.backgroundColor = "#16161D";
        scene.style.opacity = "1";
        actor1.style.opacity = "1";
        unlockEngine();
    }
}

//// Trigger Events!!!
async function triggerEvent(eventName, isStandalone = true) {
    /// Dialogue Exists Event (Fushigi stalling)
    if (eventName === "begin_dialogue") {
        startScreen.classList.add("fade-out");
        await sleep(2000);
        startScreen.style.display = "none";
        body.style.backgroundColor = "#16161D";
        scene.style.opacity = "1";
        await sleep(2000);
        setWindowAura(dialogueAura, "superconscious");
        dialogueAura.style.setProperty('--aura-width', '1500px');
        dialogueAura.style.setProperty('--aura-height', '400px');
        await sleep(2500);
    }
    
    if (eventName === "showActor2") {
        actor1.classList.add("push-aside");
        actor2.classList.add("enter-stage");
        setWindowAura(actor2, "subconscious");
        await sleep(1200);
    }
    
    if (eventName === "show_quiet_visual") {
        // Handle background mid-sentence triggers here
        console.log("Popping in quiet visual...");
    }
    
    /// Show Problem Statement
    if (eventName === "show_problem_statement") {
        const problem_statement = document.getElementById('problem_statement');
        if (problem_statement) problem_statement.classList.add('show_problem_statement');
        await sleep(1500);
    }

    /// Salt Show False Problem 1
    if (eventName === "salt_show_false_problem1") {
        actor3_video.src = "backend/assets/collections/equifinality_anamnesis_inapposite/salt_falseProblem_p1_v1.webm";
        actor3_video.load();
        actor3.classList.add("spawn_v1");
        await sleep(1200);
        actor3_video.classList.add("spawn_v1");
        await sleep(500);
        actor3_video.playbackRate = 0.6;
        await sleep(750);
        actor3_video.play();
    }

    /// Salt Whack Copy E
    if (eventName === "salt_whack_copy_E") {
        actor3_video.src = "backend/assets/collections/equifinality_anamnesis_inapposite/salt_falseProblem_p2_v1.webm";
        actor3_video.load();
        actor3_video.play();
    }

    /// Very important Stop Codon
    if (isStandalone) unlockEngine();
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }