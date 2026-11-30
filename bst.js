
// Node class
class Node {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
    }
}

// BST class
class BinarySearchTree {

    constructor() {
        this.root = null;
    }

    // INSERT
    insert(value) {
        const newNode = new Node(value);

        if (this.root === null) {
            this.root = newNode;
            return true;
        }

        let current = this.root;

        while (true) {

            if (value === current.value) {
                return false;
            }

            if (value < current.value) {

                if (current.left === null) {
                    current.left = newNode;
                    return true;
                }

                current = current.left;

            } else {

                if (current.right === null) {
                    current.right = newNode;
                    return true;
                }

                current = current.right;
            }
        }
    }

    // SEARCH
    search(value) {
        let current = this.root;

        while (current !== null) {

            if (value === current.value) {
                return true;
            }

            if (value < current.value) {
                current = current.left;
            } else {
                current = current.right;
            }
        }

        return false;
    }

    // FIND MINIMUM VALUE
    findMin(node) {
        while (node.left !== null) {
            node = node.left;
        }

        return node;
    }

    // DELETE
    delete(value) {
        let deleted = false;

        const remove = (node, value) => {

            if (node === null) {
                return null;
            }

            if (value < node.value) {
                node.left = remove(node.left, value);

            } else if (value > node.value) {
                node.right = remove(node.right, value);

            } else {

                deleted = true;

                // Case 1: No child
                if (node.left === null && node.right === null) {
                    return null;
                }

                // Case 2: One child
                if (node.left === null) {
                    return node.right;
                }

                if (node.right === null) {
                    return node.left;
                }

                // Case 3: Two children
                const successor = this.findMin(node.right);

                node.value = successor.value;

                node.right = remove(node.right, successor.value);
            }

            return node;
        };

        this.root = remove(this.root, value);

        return deleted;
    }

    // INORDER
    inorder(node, result = []) {

        if (node !== null) {
            this.inorder(node.left, result);
            result.push(node.value);
            this.inorder(node.right, result);
        }

        return result;
    }

    // PREORDER
    preorder(node, result = []) {

        if (node !== null) {
            result.push(node.value);
            this.preorder(node.left, result);
            this.preorder(node.right, result);
        }

        return result;
    }

    // POSTORDER
    postorder(node, result = []) {

        if (node !== null) {
            this.postorder(node.left, result);
            this.postorder(node.right, result);
            result.push(node.value);
        }

        return result;
    }
}


// Create BST
const bst = new BinarySearchTree();


// HTML Elements
const nodeInput = document.getElementById("nodeInput");
const message = document.getElementById("message");
const treeContainer = document.getElementById("treeContainer");
const traversalResult = document.getElementById("traversalResult");


// INSERT BUTTON
document.getElementById("insertBtn").addEventListener("click", () => {

    const value = Number(nodeInput.value);

    if (nodeInput.value.trim() === "" || !Number.isFinite(value)) {
        message.textContent = "Please enter a valid number.";
        return;
    }

    const inserted = bst.insert(value);

    if (inserted) {
        message.textContent = value + " inserted successfully.";
    } else {
        message.textContent = "Duplicate values are not allowed.";
    }

    nodeInput.value = "";
    renderTree();
});


// SEARCH BUTTON
document.getElementById("searchBtn").addEventListener("click", () => {

    const value = Number(nodeInput.value);

    if (nodeInput.value.trim() === "" || !Number.isFinite(value)) {
        message.textContent = "Please enter a valid number.";
        return;
    }

    if (bst.search(value)) {
        message.textContent = value + " found in the BST.";
    } else {
        message.textContent = value + " not found in the BST.";
    }

    nodeInput.value = "";
    renderTree(value);
});


// DELETE BUTTON
document.getElementById("deleteBtn").addEventListener("click", () => {

    const value = Number(nodeInput.value);

    if (nodeInput.value.trim() === "" || !Number.isFinite(value)) {
        message.textContent = "Please enter a valid number.";
        return;
    }

    const deleted = bst.delete(value);

    if (deleted) {
        message.textContent = value + " deleted successfully.";
    } else {
        message.textContent = value + " not found in the BST.";
    }

    nodeInput.value = "";
    renderTree();
});


// RESET BUTTON
document.getElementById("resetBtn").addEventListener("click", () => {

    bst.root = null;

    message.textContent = "BST cleared successfully.";

    traversalResult.textContent = "Traversal output will appear here.";

    renderTree();
});


// INORDER BUTTON
document.getElementById("inorderBtn").addEventListener("click", () => {

    const result = bst.inorder(bst.root);

    traversalResult.textContent = result.length
        ? result.join(" → ")
        : "Tree is Empty";
});


// PREORDER BUTTON
document.getElementById("preorderBtn").addEventListener("click", () => {

    const result = bst.preorder(bst.root);

    traversalResult.textContent = result.length
        ? result.join(" → ")
        : "Tree is Empty";
});


// POSTORDER BUTTON
document.getElementById("postorderBtn").addEventListener("click", () => {

    const result = bst.postorder(bst.root);

    traversalResult.textContent = result.length
        ? result.join(" → ")
        : "Tree is Empty";
});


// RENDER TREE
function renderTree(highlightValue = null) {

    treeContainer.innerHTML = "";

    if (bst.root === null) {
        treeContainer.innerHTML =
            '<p class="empty-message">Binary Search Tree is Empty</p>';
        return;
    }

    const nodePositions = [];
    const edges = [];

    const horizontalGap = 65;
    const verticalGap = 75;
    const radius = 21;

    let maxX = 0;
    let maxY = 0;

    function calculatePositions(node, x, y, offset) {

        if (node === null) return;

        nodePositions.push({
            node: node,
            x: x,
            y: y
        });

        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);

        if (node.left !== null) {

            const childX = x - offset;

            edges.push({
                x1: x,
                y1: y,
                x2: childX,
                y2: y + verticalGap
            });

            calculatePositions(
                node.left,
                childX,
                y + verticalGap,
                offset / 2
            );
        }

        if (node.right !== null) {

            const childX = x + offset;

            edges.push({
                x1: x,
                y1: y,
                x2: childX,
                y2: y + verticalGap
            });

            calculatePositions(
                node.right,
                childX,
                y + verticalGap,
                offset / 2
            );
        }
    }

    const initialOffset = Math.max(
        70,
        Math.pow(2, Math.min(getHeight(bst.root) - 1, 6)) * horizontalGap
    );

    calculatePositions(
        bst.root,
        initialOffset + 30,
        35,
        initialOffset / 2
    );

    const width = Math.max(maxX + initialOffset + 30, 150);
    const height = maxY + 65;

    const svgNS = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");

    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.classList.add("tree-svg");

    // Draw connecting lines
    edges.forEach(edge => {

        const line = document.createElementNS(svgNS, "line");

        line.setAttribute("x1", edge.x1);
        line.setAttribute("y1", edge.y1);
        line.setAttribute("x2", edge.x2);
        line.setAttribute("y2", edge.y2);

        svg.appendChild(line);
    });

    // Draw nodes
    nodePositions.forEach(item => {

        const circle = document.createElementNS(svgNS, "circle");

        circle.setAttribute("cx", item.x);
        circle.setAttribute("cy", item.y);
        circle.setAttribute("r", radius);

        if (item.node.value === highlightValue) {
            circle.classList.add("found");
        }

        const text = document.createElementNS(svgNS, "text");

        text.setAttribute("x", item.x);
        text.setAttribute("y", item.y);

        text.textContent = item.node.value;

        svg.appendChild(circle);
        svg.appendChild(text);
    });

    treeContainer.appendChild(svg);
}


// CALCULATE TREE HEIGHT
function getHeight(node) {

    if (node === null) return 0;

    return 1 + Math.max(
        getHeight(node.left),
        getHeight(node.right)
    );
}


// Initial rendering
renderTree();
