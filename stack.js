
const stack = [];
const MAX_SIZE = 8;

const stackInput = document.getElementById("stackInput");
const stackDisplay = document.getElementById("stack");
const message = document.getElementById("message");

const pushBtn = document.getElementById("pushBtn");
const popBtn = document.getElementById("popBtn");
const peekBtn = document.getElementById("peekBtn");
const clearBtn = document.getElementById("clearBtn");

// Display the stack
function renderStack() {
    stackDisplay.innerHTML = "";

    if (stack.length === 0) {
        stackDisplay.innerHTML =
            '<div class="empty-message">Stack is Empty</div>';
        return;
    }

    stack.forEach((element, index) => {
        const box = document.createElement("div");

        box.className = "stack-element";

        if (index === stack.length - 1) {
            box.classList.add("highlight");
        }

        box.textContent = element;

        stackDisplay.appendChild(box);
    });
}

// PUSH operation
function push() {
    const value = stackInput.value.trim();

    if (value === "") {
        message.textContent = "Please enter a value!";
        return;
    }

    if (stack.length === MAX_SIZE) {
        message.textContent = "Stack Overflow! Stack is Full.";
        return;
    }

    stack.push(Number(value));

    message.textContent = value + " pushed into the stack.";

    stackInput.value = "";
    renderStack();
}

// POP operation
function pop() {
    if (stack.length === 0) {
        message.textContent = "Stack Underflow! Stack is Empty.";
        return;
    }

    const removed = stack.pop();

    message.textContent = removed + " removed from the stack.";

    renderStack();
}

// PEEK operation
function peek() {
    if (stack.length === 0) {
        message.textContent = "Stack is Empty!";
        return;
    }

    const topElement = stack[stack.length - 1];

    message.textContent = "Top Element is: " + topElement;
}

// CLEAR operation
function clearStack() {
    stack.length = 0;

    message.textContent = "Stack Cleared Successfully!";

    renderStack();
}

// Button event listeners
pushBtn.addEventListener("click", push);
popBtn.addEventListener("click", pop);
peekBtn.addEventListener("click", peek);
clearBtn.addEventListener("click", clearStack);

// Initial display
renderStack();
