// ==========================================
// SELECTION SORT VISUALIZER
// ==========================================

// Get HTML elements

const arrayInput = document.getElementById("selection-array-input");
const generateBtn = document.getElementById("selection-generate-btn");
const randomBtn = document.getElementById("selection-random-btn");

const arrayContainer = document.getElementById("selection-array-container");
const errorMessage = document.getElementById("selection-error");
const statusMessage = document.getElementById("selection-status");

const playBtn = document.getElementById("selection-play-btn");
const pauseBtn = document.getElementById("selection-pause-btn");
const stepBtn = document.getElementById("selection-step-btn");
const resetBtn = document.getElementById("selection-reset-btn");

const passCount = document.getElementById("selection-pass-count");
const comparisonCount = document.getElementById("selection-comparison-count");
const swapCount = document.getElementById("selection-swap-count");

const sortedArray = document.getElementById("selection-sorted-array");
const yearElement = document.getElementById("selection-year");


// ==========================================
// VARIABLES
// ==========================================

let bars = [];
let initialArray = [];

let operations = [];
let stepIndex = 0;

let comparisons = 0;
let swaps = 0;
let currentPass = 0;
let sortedCount = 0;

let minimumIndex = -1;
let compareIndex = -1;

let isPlaying = false;
let isFinished = false;

let playTimer = null;
let nextBarId = 0;

const DELAY = 700;
const MAX_ARRAY_SIZE = 20;


// ==========================================
// CREATE BAR OBJECTS
// ==========================================

function createBars(numbers) {
    return numbers.map(number => ({
        id: nextBarId++,
        value: number
    }));
}


// ==========================================
// VALIDATE USER INPUT
// ==========================================

function getUserArray() {

    const input = arrayInput.value.trim();

    if (input === "") {
        throw new Error("Please enter some numbers.");
    }

    const values = input.split(",");

    if (values.length > MAX_ARRAY_SIZE) {
        throw new Error(`Please enter no more than ${MAX_ARRAY_SIZE} numbers.`);
    }

    const numbers = values.map(value => {

        const trimmedValue = value.trim();

        if (trimmedValue === "") {
            throw new Error("Please check your input. Empty values are not allowed.");
        }

        const number = Number(trimmedValue);

        if (!Number.isFinite(number)) {
            throw new Error("Please enter valid numbers separated by commas.");
        }

        return number;
    });

    return numbers;
}


// ==========================================
// BUILD SELECTION SORT OPERATIONS
// ==========================================

function buildOperations() {

    operations = [];

    // Temporary copy used to prepare the steps
    const temporaryArray = [...initialArray];

    const n = temporaryArray.length;

    // Selection Sort passes
    for (let i = 0; i < n - 1; i++) {

        // Assume the first unsorted element is minimum
        let minIndex = i;

        // Compare it with the remaining unsorted elements
        for (let j = i + 1; j < n; j++) {

            // Check whether a new minimum is found
            if (temporaryArray[j] < temporaryArray[minIndex]) {
                minIndex = j;
            }

            // Store this comparison
            operations.push({
                type: "compare",
                pass: i + 1,
                compareIndex: j,
                minIndex: minIndex
            });
        }

        // Store the swap at the end of this pass
        operations.push({
            type: "swap",
            pass: i + 1,
            startIndex: i,
            minIndex: minIndex,
            swapNeeded: minIndex !== i,
            sortedCount: i + 1
        });

        // Perform the swap in the temporary array
        if (minIndex !== i) {

            const temp = temporaryArray[i];

            temporaryArray[i] = temporaryArray[minIndex];

            temporaryArray[minIndex] = temp;
        }
    }
}


// ==========================================
// RENDER ARRAY BARS
// ==========================================

function renderBars(animate = false) {

    // Save current positions before changing the order
    const oldPositions = new Map();

    if (animate) {
        arrayContainer.querySelectorAll(".selection-bar").forEach(bar => {
            oldPositions.set(
                Number(bar.dataset.id),
                bar.getBoundingClientRect().left
            );
        });
    }

    // Find the largest absolute value for bar scaling
    const maxValue = Math.max(
        1,
        ...bars.map(bar => Math.abs(bar.value))
    );

    // Create or reuse each bar
    bars.forEach((bar, index) => {

        let element = arrayContainer.querySelector(
            `[data-id="${bar.id}"]`
        );

        if (!element) {
            element = document.createElement("div");
            element.className = "selection-bar";
            element.dataset.id = bar.id;
        }

        // Calculate height
        const height = 35 + (Math.abs(bar.value) / maxValue) * 155;

        element.style.setProperty("--bar-height", `${height}px`);

        // Display the number
        element.textContent = bar.value;

        // Remove previous highlighting
        element.classList.remove(
            "minimum",
            "comparing",
            "sorted"
        );

        // Mark sorted elements
        if (index < sortedCount || isFinished) {
            element.classList.add("sorted");
        }

        // Highlight the current minimum
        if (!isFinished && index === minimumIndex) {
            element.classList.add("minimum");
        }

        // Highlight the element being compared
        if (
            !isFinished &&
            index === compareIndex &&
            index !== minimumIndex
        ) {
            element.classList.add("comparing");
        }

        // Append in the current array order
        arrayContainer.appendChild(element);
    });

    // Animate bars when their positions change
    if (animate) {

        const newElements = arrayContainer.querySelectorAll(".selection-bar");

        newElements.forEach(element => {

            const id = Number(element.dataset.id);

            const oldLeft = oldPositions.get(id);

            if (oldLeft === undefined) return;

            const newLeft = element.getBoundingClientRect().left;

            const difference = oldLeft - newLeft;

            if (difference !== 0) {

                element.style.transition = "none";
                element.style.transform = `translateX(${difference}px)`;

                // Force the browser to apply the starting position
                element.offsetWidth;

                requestAnimationFrame(() => {
                    element.style.transition = "transform 0.4s ease";
                    element.style.transform = "translateX(0)";
                });
            }
        });
    }
}


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStatistics() {

    passCount.textContent = currentPass;
    comparisonCount.textContent = comparisons;
    swapCount.textContent = swaps;
}


// ==========================================
// UPDATE BUTTON STATES
// ==========================================

function updateButtons() {

    playBtn.disabled = isPlaying || isFinished;
    pauseBtn.disabled = !isPlaying;
    stepBtn.disabled = isPlaying || isFinished;
}


// ==========================================
// LOAD A NEW ARRAY
// ==========================================

function loadArray(numbers) {

    // Stop any existing animation
    pauseSorting();

    initialArray = [...numbers];

    nextBarId = 0;

    bars = createBars(numbers);

    // Reset all counters and states
    operations = [];
    stepIndex = 0;

    comparisons = 0;
    swaps = 0;
    currentPass = 0;
    sortedCount = 0;

    minimumIndex = -1;
    compareIndex = -1;

    isFinished = false;

    // Prepare the sorting steps
    buildOperations();

    // Clear previous visualization
    arrayContainer.innerHTML = "";

    sortedArray.textContent = "Not sorted yet";

    errorMessage.textContent = "";

    if (numbers.length === 1) {
        isFinished = true;
        sortedCount = 1;
        sortedArray.textContent = numbers.join(", ");
        statusMessage.textContent = "Only one element. The array is already sorted.";
    } else {
        statusMessage.textContent = "Ready to sort. Press Play or Next Step.";
    }

    renderBars();
    updateStatistics();
    updateButtons();
}


// ==========================================
// PERFORM ONE STEP
// ==========================================

function nextStep() {

    // Nothing left to execute
    if (stepIndex >= operations.length) {
        finishSorting();
        return false;
    }

    const operation = operations[stepIndex];

    // --------------------------------------
    // COMPARISON STEP
    // --------------------------------------

    if (operation.type === "compare") {

        currentPass = operation.pass;

        comparisons++;

        minimumIndex = operation.minIndex;
        compareIndex = operation.compareIndex;

        const currentValue = bars[compareIndex].value;
        const minimumValue = bars[minimumIndex].value;

        if (minimumIndex === compareIndex) {

            statusMessage.textContent =
                `Pass ${currentPass}: ${currentValue} is the new minimum.`;

        } else {

            statusMessage.textContent =
                `Pass ${currentPass}: Comparing ${currentValue} with current minimum ${minimumValue}.`;
        }

        renderBars();
    }

    // --------------------------------------
    // SWAP STEP
    // --------------------------------------

    else if (operation.type === "swap") {

        currentPass = operation.pass;

        const startIndex = operation.startIndex;
        const minIndex = operation.minIndex;

        if (operation.swapNeeded) {

            // Exchange the two elements
            const temp = bars[startIndex];

            bars[startIndex] = bars[minIndex];

            bars[minIndex] = temp;

            swaps++;

            statusMessage.textContent =
                `Pass ${currentPass} completed. Swapped ${bars[startIndex].value} into position ${startIndex + 1}.`;

        } else {

            statusMessage.textContent =
                `Pass ${currentPass} completed. The minimum element is already in the correct position.`;
        }

        sortedCount = operation.sortedCount;

        minimumIndex = -1;
        compareIndex = -1;

        renderBars(true);
    }

    stepIndex++;

    updateStatistics();

    // Check whether all operations are complete
    if (stepIndex >= operations.length) {
        finishSorting();
    }

    return true;
}


// ==========================================
// FINISH SORTING
// ==========================================

function finishSorting() {

    pauseSorting();

    isFinished = true;

    sortedCount = bars.length;

    minimumIndex = -1;
    compareIndex = -1;

    renderBars();

    const result = bars.map(bar => bar.value);

    sortedArray.textContent = result.join(", ");

    statusMessage.textContent =
        "Sorting completed successfully!";

    updateButtons();
}


// ==========================================
// PLAY
// ==========================================

function playSorting() {

    // Prevent multiple timers from running together
    if (isPlaying || isFinished) {
        return;
    }

    isPlaying = true;

    updateButtons();

    function playNext() {

        if (!isPlaying) return;

        const hasMoreSteps = nextStep();

        if (hasMoreSteps && isPlaying && !isFinished) {
            playTimer = setTimeout(playNext, DELAY);
        }
    }

    playNext();
}


// ==========================================
// PAUSE
// ==========================================

function pauseSorting() {

    isPlaying = false;

    if (playTimer !== null) {
        clearTimeout(playTimer);
        playTimer = null;
    }

    updateButtons();
}


// ==========================================
// RESET
// ==========================================

function resetSorting() {

    pauseSorting();

    if (initialArray.length === 0) return;

    // Restore the original array
    loadArray(initialArray);

    statusMessage.textContent =
        "Array reset. Ready to start again.";
}


// ==========================================
// GENERATE RANDOM ARRAY
// ==========================================

function generateRandomArray() {

    const size = Math.floor(Math.random() * 4) + 5;

    const numbers = [];

    for (let i = 0; i < size; i++) {

        // Values can be negative, zero or positive
        numbers.push(Math.floor(Math.random() * 101) - 30);
    }

    arrayInput.value = numbers.join(", ");

    loadArray(numbers);
}


// ==========================================
// EVENT LISTENERS
// ==========================================

// Generate array from user input

generateBtn.addEventListener("click", () => {

    try {

        const numbers = getUserArray();

        loadArray(numbers);

    } catch (error) {

        errorMessage.textContent = error.message;
    }
});


// Generate random array

randomBtn.addEventListener("click", generateRandomArray);


// Play

playBtn.addEventListener("click", playSorting);


// Pause

pauseBtn.addEventListener("click", pauseSorting);


// Next Step

stepBtn.addEventListener("click", () => {

    if (!isPlaying && !isFinished) {
        nextStep();
    }
});


// Reset

resetBtn.addEventListener("click", resetSorting);


// Footer year

yearElement.textContent = new Date().getFullYear();


// ==========================================
// INITIALIZE VISUALIZER
// ==========================================

try {

    const numbers = getUserArray();

    loadArray(numbers);

} catch (error) {

    errorMessage.textContent = error.message;
}