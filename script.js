
// DOM references
const templateButtons = document.querySelectorAll("button[data-count]");
const buttons = document.querySelectorAll("button[data-color]");
const dishContainer = document.querySelector("#dish-container");
const dropCounter = document.querySelector("#drop-counter");
const clearButton = document.querySelector("#clear-selection");
const selectedPaint = document.querySelector("#selected-paint");

// Paint configuration
const maxVisualDrops = 10;

const paintColors = {
    red: "#FF0000",
    orange: "#FFA500",
    yellow: "#FFFF00",
    green: "#008000",
    blue: "#0000FF",
    indigo: "#4B0082",
    violet: "#EE82EE",
    cyan: "#00FFFF",
    magenta: "#FF00FF",
    brown: "#A52A2A",
    black: "#000000",
    white: "#FFFFFF",
    grey: "#808080"
};

// Application state
let selectedColor = null;
let dishes = [];

// Functions
function createDishes(count) {
    dishes = [];
    dishContainer.replaceChildren();
    dropCounter.textContent = "Drops added: 0";

    const rows = Math.ceil(count / 5);
    dishContainer.style.setProperty("--dish-rows", rows);

    for (let i = 0; i < count; i++) {
        let dish = {
            color: "",
            drops: 0,
            ingredients: {}
        };

        dishes.push(dish);

        const dishElement = document.createElement("div");
        dishElement.classList.add("mixing-dish");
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
                selectedPaint.style.backgroundColor = selectedColor.color;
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

// Event listeners
buttons.forEach(function (button) {
    button.style.backgroundColor = paintColors[button.dataset.color];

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

        selectedPaint.style.backgroundColor = selectedColor.color;
        button.classList.add("selected");
    });
});

clearButton.addEventListener("click", function () {
    buttons.forEach(function (paintButton) {
        paintButton.classList.remove("selected");
    });

    selectedColor = null;
    selectedPaint.style.backgroundColor = "";
});

templateButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const count = Number(button.dataset.count);
        createDishes(count);
    });
});

// Initialize application
createDishes(5);
