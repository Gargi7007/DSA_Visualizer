
const graph = {
    A: { B: 4, D: 5 },
    B: { A: 4, C: 2, D: 10 },
    C: { B: 2, D: 3, E: 6 },
    D: { A: 5, B: 10, C: 3, E: 7 },
    E: { C: 6, D: 7 }
};

const nodes = ["A", "B", "C", "D", "E"];

const edges = [
    ["A", "B"], ["A", "D"],
    ["B", "C"], ["B", "D"],
    ["C", "D"], ["C", "E"],
    ["D", "E"]
];

let distances = {};
let visited = new Set();
let previous = {};
let currentNode = null;
let started = false;
let finished = false;
let steps = [];

const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");
const startSelect = document.getElementById("startNode");
const status = document.getElementById("status");
const distanceTable = document.getElementById("distanceTable");

function initialize() {
    distances = {};
    previous = {};
    visited = new Set();
    currentNode = null;
    steps = [];
    started = false;
    finished = false;

    nodes.forEach(node => {
        distances[node] = Infinity;
        previous[node] = null;
    });

    distances[startSelect.value] = 0;

    updateDistances();
    updateGraph();

    status.textContent = "Click Start to begin the algorithm.";
    startBtn.disabled = false;
    nextBtn.disabled = true;
}

function updateDistances() {
    distanceTable.innerHTML = "";

    nodes.forEach(node => {
        const card = document.createElement("div");
        card.className = "distance-card";

        card.innerHTML = `
            Node ${node}
            <strong>
                ${distances[node] === Infinity ? "∞" : distances[node]}
            </strong>
        `;

        distanceTable.appendChild(card);
    });
}

function updateGraph() {
    nodes.forEach(node => {
        const circle = document.getElementById(`node-${node}`);

        circle.classList.remove("current", "visited", "path");

        if (visited.has(node)) {
            circle.classList.add("visited");
        }

        if (node === currentNode && !finished) {
            circle.classList.add("current");
        }
    });

    edges.forEach(([u, v]) => {
        const edge = document.getElementById(u + v) ||
                     document.getElementById(v + u);

        edge.classList.remove("active");

        if (previous[v] === u || previous[u] === v) {
            edge.classList.add("active");
        }
    });
}

function startAlgorithm() {
    if (started) return;

    started = true;
    startBtn.disabled = true;
    startSelect.disabled = true;
    nextBtn.disabled = false;

    status.textContent = "Algorithm started. Finding the nearest unvisited node.";
    nextStep();
}

function nextStep() {
    if (finished) return;

    let minDistance = Infinity;
    let nextNode = null;

    nodes.forEach(node => {
        if (!visited.has(node) && distances[node] < minDistance) {
            minDistance = distances[node];
            nextNode = node;
        }
    });

    if (nextNode === null) {
        finishAlgorithm();
        return;
    }

    currentNode = nextNode;
    visited.add(currentNode);

    status.textContent =
        `Currently visiting node ${currentNode}. Checking its neighbours.`;

    for (const neighbour in graph[currentNode]) {
        if (!visited.has(neighbour)) {
            const newDistance =
                distances[currentNode] + graph[currentNode][neighbour];

            if (newDistance < distances[neighbour]) {
                distances[neighbour] = newDistance;
                previous[neighbour] = currentNode;
            }
        }
    }

    updateDistances();
    updateGraph();

    if (visited.size === nodes.length) {
        finishAlgorithm();
    }
}

function finishAlgorithm() {
    finished = true;
    nextBtn.disabled = true;

    const destination = nodes[nodes.length - 1];
    const path = [];

    let node = destination;

    while (node !== null) {
        path.unshift(node);
        node = previous[node];
    }

    nodes.forEach(node => {
        document.getElementById(`node-${node}`)
            .classList.remove("current");
    });

    path.forEach(node => {
        document.getElementById(`node-${node}`)
            .classList.add("path");
    });

    for (let i = 0; i < path.length - 1; i++) {
        const edge = document.getElementById(
            path[i] + path[i + 1]
        ) || document.getElementById(
            path[i + 1] + path[i]
        );

        edge.classList.add("active");
    }

    status.textContent =
        `Algorithm completed! Shortest path from ${startSelect.value} to ${destination}: ${path.join(" → ")}. Total distance: ${distances[destination]}.`;
}

startBtn.addEventListener("click", startAlgorithm);
nextBtn.addEventListener("click", nextStep);
resetBtn.addEventListener("click", initialize);

startSelect.addEventListener("change", initialize);

initialize();
