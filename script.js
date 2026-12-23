
// DOM references
const templateOptions = document.querySelector("#template-options");
const templateMenu = document.querySelector("#template-menu");
const openTemplatesButton = document.querySelector("#open-templates");
const closeTemplatesButton = document.querySelector("#close-templates");
const buttons = document.querySelectorAll("button[data-color]");
const dishContainer = document.querySelector("#dish-container");
const dropCounter = document.querySelector("#drop-counter");
const clearButton = document.querySelector("#clear-selection");
const selectedPaint = document.querySelector("#selected-paint");
const resetButton = document.querySelector("#reset-lab");
const pipette = document.querySelector("#pipette");
const pipetteDrop = document.querySelector("#pipette-drop");
const beakerTemplate = document.querySelector("#beaker-template");
const soundToggle = document.querySelector("#sound-toggle");

// Sound effects
const resetSound = new Audio("back-to-the-beginning.mp3");
resetSound.volume = 0.7;

let soundEnabled = false;
let audioContext = null;

try {
    soundEnabled = localStorage.getItem("soundEnabled") === "true";
} catch (error) {
    console.warn("Unable to load sound preference:", error);
}

soundToggle.setAttribute("aria-pressed", soundEnabled);

// Paint configuration
const maxVisualDrops = 2;

const paintColors = {
    red: "#FF0040",
    orange: "#FFA500",
    yellow: "#FFFF00",
    green: "#008000",
    blue: "#007FFF",
    indigo: "#4B0082",
    violet: "#EE82EE",
    cyan: "#00FFFF",
    magenta: "#FF00FF",
    brown: "#A52A2A",
    black: "#000000",
    white: "#FFFFFF",
    grey: "#808080"
};

const rainbowColors = [
    "#FF0040", // Red
    "#FF8500", // Orange
    "#FFD700", // Yellow
    "#24B844", // Green
    "#007FFF", // Blue
    "#9932CC", // Purple
    "#FF69B4", // Pink
    "#7F5544"  // Brown
];

// Template configuration
const dishTemplates = {
    grid15: {
        label: "15 Dishes",
        count: 15,
        columns: 5,
        rows: 3
    },

    grid16: {
        label: "16 Dishes",
        count: 16,
        columns: 4,
        rows: 4
    },

    grid20: {
        label: "20 Dishes",
        count: 20,
        columns: 5,
        rows: 4
    },

    grid25: {
        label: "25 Dishes",
        count: 25,
        columns: 5,
        rows: 5
    },

    diamond5: {
        label: "Small Diamond",
        count: 5,
        columns: 3,
        rows: 3,
        positions: [
            { row: 1, column: 2 },

            { row: 2, column: 1 },
            { row: 2, column: 2 },
            { row: 2, column: 3 },

            { row: 3, column: 2 }
        ]
    },

    triangle10: {
        label: "Triangle",
        count: 10,
        columns: 8,
        rows: 4,
        columnSpan: 2,
        positions: [
            { row: 1, column: 4 },

            { row: 2, column: 3 },
            { row: 2, column: 5 },

            { row: 3, column: 2 },
            { row: 3, column: 4 },
            { row: 3, column: 6 },

            { row: 4, column: 1 },
            { row: 4, column: 3 },
            { row: 4, column: 5 },
            { row: 4, column: 7 }
        ]
    },

    honeycomb10: {
        label: "Honeycomb",
        count: 10,
        columns: 8,
        rows: 3,
        columnSpan: 2,
        positions: [
            { row: 1, column: 2 },
            { row: 1, column: 4 },
            { row: 1, column: 6 },

            { row: 2, column: 1 },
            { row: 2, column: 3 },
            { row: 2, column: 5 },
            { row: 2, column: 7 },

            { row: 3, column: 2 },
            { row: 3, column: 4 },
            { row: 3, column: 6 }
        ]
    },

    diamond13: {
        label: "Big Diamond",
        count: 13,
        columns: 5,
        rows: 5,
        positions: [
            { row: 1, column: 3 },

            { row: 2, column: 2 },
            { row: 2, column: 3 },
            { row: 2, column: 4 },

            { row: 3, column: 1 },
            { row: 3, column: 2 },
            { row: 3, column: 3 },
            { row: 3, column: 4 },
            { row: 3, column: 5 },

            { row: 4, column: 2 },
            { row: 4, column: 3 },
            { row: 4, column: 4 },

            { row: 5, column: 3 }
        ]
    },

    heart13: {
        label: "Heart",
        count: 13,
        columns: 5,
        rows: 4,
        positions: [
            { row: 1, column: 1 },
            { row: 1, column: 2 },
            { row: 1, column: 4 },
            { row: 1, column: 5 },

            { row: 2, column: 1 },
            { row: 2, column: 2 },
            { row: 2, column: 3 },
            { row: 2, column: 4 },
            { row: 2, column: 5 },

            { row: 3, column: 2 },
            { row: 3, column: 3 },
            { row: 3, column: 4 },

            { row: 4, column: 3 }
        ]
    }
};

// Application state
let selectedColor = null;
let dishes = [];
let currentTemplate = "honeycomb10";

// Functions
function createDishes(templateName) {
    const template = dishTemplates[templateName];
    currentTemplate = templateName;

    const preview = createTemplatePreview(template);
    openTemplatesButton.replaceChildren(preview, "Choose Layout");

    dishes = [];
    dishContainer.replaceChildren();
    dropCounter.textContent = "Drops added: 0";

    dishContainer.style.setProperty("--dish-rows", template.rows);
    dishContainer.style.setProperty("--dish-columns", template.columns);
    dishContainer.style.setProperty("--dish-span", template.columnSpan ?? 1);

    for (let i = 0; i < template.count; i++) {
        let dish = {
            color: "",
            drops: 0,
            ingredients: {}
        };

        dishes.push(dish);

        const dishElement = document.createElement("div");
        dishElement.classList.add("mixing-dish");
        if (template.positions) {
            const position = template.positions[i];

            dishElement.style.gridRow = position.row;
            dishElement.style.gridColumn = `${position.column} / span ${template.columnSpan ?? 1}`;
        }
        dishContainer.appendChild(dishElement);

        const paintElement = document.createElement("div");
        paintElement.classList.add("paint-puddle");
        dishElement.appendChild(paintElement);

        dishElement.addEventListener("click", function () {
            if (selectedColor !== null) {
                addDrop(selectedColor, dish);
                dish.color = mixColors(dish);

                paintElement.style.backgroundColor = dish.color;

                const fill = Math.min(dish.drops / maxVisualDrops, 1);
                const size = Math.sqrt(fill) * 100;

                paintElement.style.width = size + "%";
                dropCounter.textContent = "Drops added: " + dish.drops;

                console.log(structuredClone(dishes));
            } else if (dish.drops > 0) {
                selectedColor = structuredClone(dish);
                updatePipette();
                playPickupSound();
            }
        });
    }
}

function addDrop(paint, selectedDish) {
    for (const color in paint.ingredients) {
        const amount = paint.ingredients[color] / paint.drops;

        if (!selectedDish.ingredients[color]) {
            selectedDish.ingredients[color] = 0;
        }

        selectedDish.ingredients[color] += amount;
    }

    selectedDish.drops += 1;
    playDropSound();

}

function mixColors(dish) {
    const mixture = [];

    for (const color in dish.ingredients) {
        const hex = paintColors[color];
        const drops = dish.ingredients[color];
        const pigment = new spectral.Color(hex);

        mixture.push([pigment, drops]);
    }

    return spectral.mix(...mixture).toString();
}

function createTemplatePreview(template) {
    const preview = document.createElement("span");
    preview.classList.add("template-preview");
    preview.setAttribute("aria-hidden", "true");

    preview.style.setProperty("--preview-columns", template.columns);
    preview.style.setProperty("--preview-span", template.columnSpan ?? 1);

    for (let i = 0; i < template.count; i++) {
        const previewDish = document.createElement("span");
        previewDish.classList.add("preview-dish");

        if (template.positions) {
            const position = template.positions[i];

            previewDish.style.gridRow = position.row;
            previewDish.style.gridColumn = `${position.column} / span ${template.columnSpan ?? 1}`;
        }

        preview.appendChild(previewDish);
    }

    return preview;
}
function createTemplateButtons() {
    templateOptions.replaceChildren();

    for (const templateName in dishTemplates) {
        const template = dishTemplates[templateName];

        const button = document.createElement("button");
        button.dataset.template = templateName;
        const preview = createTemplatePreview(template);
        button.appendChild(preview);

        const label = document.createElement("span");
        label.textContent = template.label;
        button.appendChild(label);

        button.addEventListener("click", function () {
            createDishes(templateName);
            playLayoutSound();
            templateMenu.close();
        });

        templateOptions.appendChild(button);
    }
}

function updatePipette() {
    const hasPaint = selectedColor !== null;
    const color = hasPaint ? selectedColor.color : "";

    selectedPaint.style.fill = color;
    pipetteDrop.style.fill = color;

    selectedPaint.style.visibility = hasPaint ? "visible" : "hidden";
    pipetteDrop.style.visibility = hasPaint ? "visible" : "hidden";

    pipette.setAttribute(
        "aria-label",
        hasPaint ? "Selected paint: " + color : "No paint selected"
    );
}

function createRainbowTitle() {
    const title = document.querySelector(".rainbow-title");
    const letters = title.textContent;
    let colorIndex = 0;

    title.replaceChildren();

    for (const letter of letters) {
        const span = document.createElement("span");

        span.textContent = letter;

        if (letter !== " ") {
            span.style.color = rainbowColors[colorIndex];
            colorIndex++;
        }

        title.appendChild(span);
    }
}

// Shared sound generator
function playTone(startPitch, endPitch, peakVolume,
    pitchDuration, fadeDuration, delay = 0) {
    if (!soundEnabled) return;

    if (!audioContext) {
        audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    const now = audioContext.currentTime + delay;

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(startPitch, now);
    oscillator.frequency.exponentialRampToValueAtTime(
        endPitch, now + pitchDuration
    );

    volume.gain.setValueAtTime(0.001, now);
    volume.gain.exponentialRampToValueAtTime(
        peakVolume, now + 0.01
    );
    volume.gain.exponentialRampToValueAtTime(
        0.001, now + fadeDuration
    );

    oscillator.connect(volume);
    volume.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + fadeDuration + 0.02);
}

// Paint drop sound
function playDropSound() {
    playTone(400, 900, 0.12, 0.08, 0.18);
}

// Rinse cup sound
function playRinseSound() {
    const bubbles = [350, 500, 425];

    bubbles.forEach((frequency, index) => {
        playTone(
            frequency,
            frequency * 1.8,
            0.08,
            0.07,
            0.12,
            index * 0.1
        );
    });
}

// Paint pickup sound
function playPickupSound() {
    playTone(900, 400, 0.12, 0.08, 0.18);
}

// Beaker selection sound
function playBeakerSound() {
    playTone(1200, 1150, 0.05, 0.08, 0.15);
    playTone(1800, 1750, 0.02, 0.08, 0.10);
}

// Layout selection sound
function playLayoutSound() {
    playTone(500, 280, 0.22, 0.04, 0.14);
    playTone(900, 500, 0.08, 0.03, 0.10);
}

// Event listeners
buttons.forEach(function (button) {
    const color = button.dataset.color;
    const beaker = beakerTemplate.content.cloneNode(true);

    button.style.setProperty("--paint-color", paintColors[color]);
    button.setAttribute("aria-label", button.textContent.trim());
    button.replaceChildren(beaker);

    button.addEventListener("click", function () {

        buttons.forEach(function (paintButton) {
            paintButton.classList.remove("selected");
        });

        const color = button.dataset.color;

        selectedColor = {
            color: paintColors[color],
            drops: 1,
            ingredients: {
                [color]: 1
            }
        };

        updatePipette();
        button.classList.add("selected");
        playBeakerSound();
    });
});

clearButton.addEventListener("click", function (event) {
    if (event.isTrusted) {
        playRinseSound();
    }

    buttons.forEach(function (paintButton) {
        paintButton.classList.remove("selected");
    });

    selectedColor = null;
    updatePipette();
});
soundToggle.addEventListener("click", function () {
    soundEnabled = !soundEnabled;

    soundToggle.setAttribute("aria-pressed", soundEnabled);

    if (!soundEnabled) {
        resetSound.pause();
        resetSound.currentTime = 0;
    }

    try {
        localStorage.setItem("soundEnabled", soundEnabled);
    } catch (error) {
        console.warn("Unable to save sound preference:", error);
    }
});

resetButton.addEventListener("click", function () {
    if (soundEnabled) {
        resetSound.currentTime = 0;
        resetSound.play().catch(error => {
            console.warn("Unable to play reset sound:", error);
        });
    }

    createDishes(currentTemplate);
    clearButton.click();
});

openTemplatesButton.addEventListener("click", function () {
    const templateButtons = templateOptions.querySelectorAll("button");

    templateButtons.forEach(function (button) {
        const isSelected = button.dataset.template === currentTemplate;

        button.classList.toggle("selected", isSelected);
        button.setAttribute("aria-pressed", isSelected);
    });

    templateMenu.showModal();
});

closeTemplatesButton.addEventListener("click", function () {
    templateMenu.close();
});

// Initialize application
createRainbowTitle();
createTemplateButtons();
createDishes(currentTemplate);
updatePipette();

// Register service worker for offline play
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js")
        .catch(error => {
            console.error("Offline setup failed:", error);
        });
}