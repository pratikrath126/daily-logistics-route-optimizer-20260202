const CONFIG = {
    rows: 25,
    cols: 40,
    delay: 15
};

let grid = [];
let isRunning = false;
let currentMode = 'start'; // start, end, wall, weight
let startNode = { r: 10, c: 5 };
let endNode = { r: 10, c: 30 };
let isMouseDown = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createGrid();
    updateModeUI();
});

function createGrid() {
    const container = document.getElementById('grid-container');
    container.style.gridTemplateColumns = `repeat(${CONFIG.cols}, 24px)`;
    container.style.gridTemplateRows = `repeat(${CONFIG.rows}, 24px)`;
    container.innerHTML = '';
    grid = [];

    for (let r = 0; r < CONFIG.rows; r++) {
        let row = [];
        for (let c = 0; c < CONFIG.cols; c++) {
            const div = document.createElement('div');
            div.className = 'w-6 h-6 bg-white grid-cell cursor-crosshair';
            div.dataset.r = r;
            div.dataset.c = c;
            
            // Event Listeners
            div.addEventListener('mousedown', () => { isMouseDown = true; handleInteraction(r, c); });
            div.addEventListener('mouseenter', () => { if (isMouseDown) handleInteraction(r, c); });
            div.addEventListener('mouseup', () => { isMouseDown = false; });
            
            container.appendChild(div);
            row.push({
                element: div,
                r, c,
                isWall: false,
                isWeight: false,
                distance: Infinity,
                totalDistance: Infinity,
                visited: false,
                parent: null
            });
        }
        grid.push(row);
    }

    // Global mouseup to catch drags ending outside grid
    document.addEventListener('mouseup', () => isMouseDown = false);

    renderSpecialNodes();
}

function setMode(mode) {
    if (isRunning) return;
    currentMode = mode;
    updateModeUI();
}

function updateModeUI() {
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.classList.remove('ring-2', 'ring-accent', 'bg-slate-50');
        if (btn.id === `btn-${currentMode}`) {
            btn.classList.add('ring-2', 'ring-accent', 'bg-slate-50');
        }
    });
}

function handleInteraction(r, c) {
    if (isRunning) return;
    const node = grid[r][c];
    
    if (currentMode === 'start') {
        if (node === grid[endNode.r][endNode.c]) return;
        startNode = { r, c };
        renderSpecialNodes();
    } else if (currentMode === 'end') {
        if (node === grid[startNode.r][startNode.c]) return;
        endNode = { r, c };
        renderSpecialNodes();
    } else if (currentMode === 'wall') {
        if (isStartOrEnd(r, c)) return;
        node.isWall = !node.isWall;
        node.isWeight = false;
        updateNodeVisual(node);
    } else if (currentMode === 'weight') {
        if (isStartOrEnd(r, c)) return;
        node.isWeight = !node.isWeight;
        node.isWall = false;
        updateNodeVisual(node);
    }
}

function isStartOrEnd(r, c) {
    return (r === startNode.r && c === startNode.c) || (r === endNode.r && c === endNode.c);
}

function renderSpecialNodes() {
    grid.forEach(row => row.forEach(node => {
        node.element.innerHTML = '';
        node.element.classList.remove('bg-green-500', 'bg-red-500');
        
        if (node.r === startNode.r && node.c === startNode.c) {
            node.element.classList.add('bg-green-500');
        } else if (node.r === endNode.r && node.c === endNode.c) {
            node.element.classList.add('bg-red-500');
        }
    }));
}

function updateNodeVisual(node) {
    node.element.className = 'w-6 h-6 grid-cell cursor-crosshair'; // Reset
    if (node.isWall) {
        node.element.classList.add('bg-slate-700');
    } else if (node.isWeight) {
        node.element.classList.add('bg-orange-200');
    } else {
        node.element.classList.add('bg-white');
    }
    
    if (node.r === startNode.r && node.c === startNode.c) node.element.classList.add('bg-green-500');
    if (node.r === endNode.r && node.c === endNode.c) node.element.classList.add('bg-red-500');
}

function resetGrid(fullReset = false) {
    if (isRunning) return;
    grid.forEach(row => row.forEach(node => {
        node.distance = Infinity;
        node.totalDistance = Infinity;
        node.visited = false;
        node.parent = null;
        node.element.classList.remove('node-visited', 'node-path', 'bg-blue-200', 'bg-emerald-400');
        
        if (fullReset) {
            node.isWall = false;
            node.isWeight = false;
            updateNodeVisual(node);
        }
    }));
    
    if (fullReset) {
        startNode = { r: 10, c: 5 };
        endNode = { r: 10, c: 30 };
        renderSpecialNodes();
    }
    
    updateStats('Ready', 0, 0);
}

async function visualizeAlgorithm() {
    if (isRunning) return;
    resetGrid(false);
    isRunning = true;
    updateStats('Computing...', 0, 0);

    const start = grid[startNode.r][startNode.c];
    const end = grid[endNode.r][endNode.c];
    
    const openSet = [start];
    start.distance = 0;
    start.totalDistance = heuristic(start, end);

    while (openSet.length > 0) {
        // Sort by total distance (f score)
        openSet.sort((a, b) => a.totalDistance - b.totalDistance);
        const current = openSet.shift();

        if (current === end) {
            await visualizePath(end);
            isRunning = false;
            updateStats('Route Optimized', calculatePathLength(end), countVisited());
            return;
        }

        current.visited = true;
        if (current !== start && current !== end) {
            current.element.classList.add('node-visited', 'bg-blue-100');
            await sleep(CONFIG.delay);
        }

        const neighbors = getNeighbors(current);
        for (const neighbor of neighbors) {
            if (neighbor.visited || neighbor.isWall) continue;

            const weight = neighbor.isWeight ? 5 : 1;
            const tentDist = current.distance + weight;

            if (tentDist < neighbor.distance) {
                neighbor.distance = tentDist;
                neighbor.totalDistance = neighbor.distance + heuristic(neighbor, end);
                neighbor.parent = current;
                
                if (!openSet.includes(neighbor)) {
                    openSet.push(neighbor);
                    if (neighbor !== end) neighbor.element.classList.add('bg-blue-200');
                }
            }
        }
        
        updateStats('Computing...', 0, countVisited());
    }

    isRunning = false;
    updateStats('No Route Found', 0, countVisited());
    alert('No path exists between origin and target.');
}

async function visualizePath(end) {
    let curr = end.parent;
    while (curr && curr.parent) {
        curr.element.classList.remove('node-visited', 'bg-blue-100', 'bg-blue-200');
        curr.element.classList.add('node-path', 'bg-emerald-400');
        await sleep(30);
        curr = curr.parent;
    }
}

function getNeighbors(node) {
    const { r, c } = node;
    const neighbors = [];
    const dirs = [[-1,0], [1,0], [0,-1], [0,1]]; // Up, Down, Left, Right
    
    for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < CONFIG.rows && nc >= 0 && nc < CONFIG.cols) {
            neighbors.push(grid[nr][nc]);
        }
    }
    return neighbors;
}

function heuristic(a, b) {
    // Manhattan distance
    return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

function calculatePathLength(end) {
    let count = 0;
    let curr = end;
    while (curr.parent) {
        count += curr.isWeight ? 5 : 1;
        curr = curr.parent;
    }
    return count;
}

function countVisited() {
    let count = 0;
    grid.forEach(r => r.forEach(n => {
        if (n.visited) count++;
    }));
    return count;
}

function updateStats(status, dist, nodes) {
    document.getElementById('status-text').innerText = status;
    document.getElementById('distance-text').innerText = dist + (dist > 0 ? ' units' : '');
    document.getElementById('nodes-text').innerText = nodes;
}

function sleep(ms) { 
    return new Promise(resolve => setTimeout(resolve, ms)); 
}