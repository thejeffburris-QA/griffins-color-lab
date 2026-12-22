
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

// Sound effects
const resetSound = new Audio("back-to-the-beginning.mp3");
resetSound.volume = 0.7;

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
    });
});

clearButton.addEventListener("click", function () {
    buttons.forEach(function (paintButton) {
        paintButton.classList.remove("selected");
    });

    selectedColor = null;
    updatePipette();
});


resetButton.addEventListener("click", function () {
    resetSound.currentTime = 0;
    resetSound.play().catch(error => {
        console.warn("Unable to play reset sound:", error);
    });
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