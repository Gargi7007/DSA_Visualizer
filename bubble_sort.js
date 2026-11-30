
// ========================================
// BUBBLE SORT VISUALIZER
// ========================================


// 1. GET HTML ELEMENTS

const arrayInput = document.getElementById("array-input");

const generateBtn = document.getElementById("generate-btn");
const randomBtn = document.getElementById("random-btn");

const arrayContainer = document.getElementById("array-container");

const playBtn = document.getElementById("play-btn");
const pauseBtn = document.getElementById("pause-btn");
const stepBtn = document.getElementById("step-btn");
const resetBtn = document.getElementById("reset-btn");

const passCount = document.getElementById("pass-count");
const comparisonCount = document.getElementById("comparison-count");
const swapCount = document.getElementById("swap-count");

const sortedArray = document.getElementById("sorted-array");
const statusMessage = document.getElementById("status-message");
const inputError = document.getElementById("input-error");

const year = document.getElementById("year");


// 2. VARIABLES

let bars = [];
let initialBars = [];

let operations = [];

let stepIndex = 0;

let comparisons = 0;
let swaps = 0;
let currentPass = 0;

let isPlaying = false;
let isFinished = false;

let playTimer = null;


// Each bar gets a unique ID.
// This helps JavaScript animate bars when they swap.

let nextBarId = 0;

const DELAY = 650;


// 3. CREATE A BAR OBJECT

function createBar(value) {

    return {
        id: nextBarId++,
        value: value
    };

}


// 4. VALIDATE AND READ USER INPUT

function getUserArray() {

    const input = arrayInput.value.trim();

    if (input === "") {
        throw new Error("Please enter some numbers.");
    }

    const parts = input.split(",");

    if (parts.length > 20) {
        throw new Error("You can enter a maximum of 20 numbers.");
    }

    const numbers = parts.map(function (part) {

        const value = part.trim();

        if (value === "") {
            throw new Error("Please check your commas and numbers.");
        }

        const number = Number(value);

        if (
            !Number.isFinite(number) ||
            number < 0 ||
            number > 999
        ) {
            throw new Error(
                "Enter valid numbers between 0 and 999."
            );
        }

        return number;

    });

    return numbers;

}


// 5. GENERATE RANDOM ARRAY

function generateRandomArray() {

    const size = Math.floor(Math.random() * 5) + 5;

    const randomNumbers = [];

    for (let i = 0; i < size; i++) {

        const number = Math.floor(Math.random() * 90) + 10;

        randomNumbers.push(number);

    }

    arrayInput.value = randomNumbers.join(", ");

    loadArray(randomNumbers);

}


// 6. BUILD BUBBLE SORT OPERATIONS

function buildOperations() {

    operations = [];

    // Create a copy for planning the comparisons.
    const temp = bars.map(function (bar) {
        return bar.value;
    });

    for (let i = 0; i < temp.length - 1; i++) {

        let swapped = false;

        for (let j = 0; j < temp.length - i - 1; j++) {

            const shouldSwap = temp[j] > temp[j + 1];

            // Save each comparison as one operation.

            operations.push({
                pass: i + 1,
                leftIndex: j,
                rightIndex: j + 1,
                shouldSwap: shouldSwap
            });


            // Simulate the swap for future operations.

            if (shouldSwap) {

                const temporary = temp[j];

                temp[j] = temp[j + 1];

                temp[j + 1] = temporary;

                swapped = true;

            }

        }

        // Stop early if no swaps happened in a pass.

        if (!swapped) {
            break;
        }

    }

}


// 7. DISPLAY ARRAY AS VERTICAL BARS

function renderBars(leftIndex = -1, rightIndex = -1, pass = 0, animate = false) {

    // Save the previous positions for animation.

    const oldPositions = new Map();

    if (animate) {

        bars.forEach(function (bar) {

            const element = document.getElementById("bar-" + bar.id);

            if (element) {
                oldPositions.set(
                    bar.id,
                    element.getBoundingClientRect().left
                );
            }

        });

    }


    // Create bars only if they do not already exist.

    bars.forEach(function (bar) {

        let element = document.getElementById("bar-" + bar.id);

        if (!element) {

            element = document.createElement("div");

            element.id = "bar-" + bar.id;

            element.classList.add("array-bar");

            element.textContent = bar.value;

            element.setAttribute("role", "img");

        }

        // Calculate the bar height.

        const maxValue = Math.max(...bars.map(b => b.value), 1);

        const height = Math.max(
            24,
            (bar.value / maxValue) * 210
        );

        element.style.height = height + "px";

        element.setAttribute(
            "aria-label",
            "Value " + bar.value
        );

        // Remove old classes.

        element.classList.remove("comparing", "sorted");

        // Highlight the two compared elements.

        if (
            bars.indexOf(bar) === leftIndex ||
            bars.indexOf(bar) === rightIndex
        ) {

            element.classList.add("comparing");

        }

        // Highlight the sorted part after completed passes.

        else if (
            isFinished ||
            (pass > 0 && bars.indexOf(bar) >= bars.length - (pass - 1))
        ) {

            element.classList.add("sorted");

        }

        // Add bars to the container in their current order.

        arrayContainer.appendChild(element);

    });


    // FLIP animation: animate bars to their new positions.

    if (animate) {

        bars.forEach(function (bar) {

            const element = document.getElementById("bar-" + bar.id);

            const oldLeft = oldPositions.get(bar.id);

            if (oldLeft === undefined) return;

            const newLeft = element.getBoundingClientRect().left;

            const difference = oldLeft - newLeft;

            if (difference !== 0) {

                element.style.transition = "none";

                element.style.transform =
                    "translateX(" + difference + "px)";

                // Force the browser to apply the starting position.

                element.offsetHeight;

                requestAnimationFrame(function () {

                    element.style.transition = "";

                    element.style.transform = "";

                });

            }

        });

    }

}


// 8. LOAD A NEW ARRAY

function loadArray(numbers) {

    pauseSorting();

    bars = numbers.map(createBar);

    initialBars = bars.map(function (bar) {
        return { ...bar };
    });

    stepIndex = 0;

    comparisons = 0;
    swaps = 0;
    currentPass = 0;

    isFinished = false;

    buildOperations();

    arrayContainer.innerHTML = "";

    renderBars();

    updateStatistics();

    sortedArray.textContent = "Not sorted yet";

    statusMessage.textContent =
        "Ready to sort! Press Play or Next Step.";

    updateButtons();

}


// 9. UPDATE STATISTICS

function updateStatistics() {

    passCount.textContent = currentPass;

    comparisonCount.textContent = comparisons;

    swapCount.textContent = swaps;

}


// 10. COMPLETE SORTING

function finishSorting() {

    pauseSorting();

    isFinished = true;

    renderBars();

    sortedArray.textContent = "[" +
        bars.map(bar => bar.value).join(", ") +
        "]";

    statusMessage.textContent =
        "🎉 Sorting completed successfully!";

    updateButtons();

}


// 11. EXECUTE ONE COMPARISON

function nextStep() {

    if (isFinished) return;

    // Check whether all operations are completed.

    if (stepIndex >= operations.length) {

        finishSorting();

        return;

    }

    const operation = operations[stepIndex];

    const left = operation.leftIndex;

    const right = operation.rightIndex;

    currentPass = operation.pass;

    comparisons++;


    // Compare and swap adjacent elements.

    if (operation.shouldSwap) {

        const temporary = bars[left];

        bars[left] = bars[right];

        bars[right] = temporary;

        swaps++;

        statusMessage.textContent =
            "Swapping " +
            bars[left].value +
            " and " +
            bars[right].value;

    }

    else {

        statusMessage.textContent =
            "Comparing " +
            bars[left].value +
            " and " +
            bars[right].value +
            " — No swap needed.";

    }


    // Display updated bars.

    renderBars(left, right, currentPass, operation.shouldSwap);

    stepIndex++;

    updateStatistics();


    // Finish after the last comparison.

    if (stepIndex >= operations.length) {

        finishSorting();

    }

}


// 12. PLAY SORTING AUTOMATICALLY

function playSorting() {

    if (isPlaying || isFinished) return;

    isPlaying = true;

    updateButtons();

    function playNext() {

        if (!isPlaying) return;

        nextStep();

        if (isPlaying && !isFinished) {

            playTimer = setTimeout(playNext, DELAY);

        }

    }

    playNext();

}


// 13. PAUSE SORTING

function pauseSorting() {

    isPlaying = false;

    clearTimeout(playTimer);

    playTimer = null;

    updateButtons();

}


// 14. RESET SORTING

function resetSorting() {

    pauseSorting();

    bars = initialBars.map(function (bar) {
        return { ...bar };
    });

    stepIndex = 0;

    comparisons = 0;
    swaps = 0;
    currentPass = 0;

    isFinished = false;

    arrayContainer.innerHTML = "";

    renderBars();

    updateStatistics();

    sortedArray.textContent = "Not sorted yet";

    statusMessage.textContent =
        "Array reset! Ready to start again.";

    updateButtons();

}


// 15. UPDATE BUTTON STATES

function updateButtons() {

    playBtn.disabled = isPlaying || isFinished;

    pauseBtn.disabled = !isPlaying;

    stepBtn.disabled = isPlaying || isFinished;

}


// 16. BUTTON EVENT LISTENERS

generateBtn.addEventListener("click", function () {

    try {

        const numbers = getUserArray();

        inputError.textContent = "";

        loadArray(numbers);

    }

    catch (error) {

        inputError.textContent = error.message;

    }

});


randomBtn.addEventListener("click", generateRandomArray);


playBtn.addEventListener("click", playSorting);


pauseBtn.addEventListener("click", pauseSorting);


stepBtn.addEventListener("click", function () {

    pauseSorting();

    nextStep();

});


resetBtn.addEventListener("click", resetSorting);


// 17. UPDATE FOOTER YEAR

year.textContent = new Date().getFullYear();


// 18. INITIALIZE VISUALIZER

try {

    const numbers = getUserArray();

    loadArray(numbers);

}

catch (error) {

    inputError.textContent = error.message;

}
