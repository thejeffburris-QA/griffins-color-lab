// DOM references
const templateButtons = document.querySelectorAll("button[data-count]");
const buttons = document.querySelectorAll("button[data-color]");
const dishContainer = document.querySelector("#dish-container");
const dropCounter = document.querySelector("#drop-counter");
const clearButton = document.querySelector("#clear-selection");
const maxVisualDrops = 10;

// Paint configuration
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
            }
        });
    }
}

function addDrop(selectedColor, selectedDish) {
    if (!selectedDish.ingredients[selectedColor]) {
        selectedDish.ingredients[selectedColor] = 0;
    }

    selectedDish.ingredients[selectedColor] += 1;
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

        selectedColor = button.dataset.color;
        button.classList.add("selected");
    });
});

clearButton.addEventListener("click", function () {
    buttons.forEach(function (paintButton) {
        paintButton.classList.remove("selected");
    });

    selectedColor = null;
});

templateButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const count = Number(button.dataset.count);
        createDishes(count);
    });
});

// Initialize application
createDishes(5);