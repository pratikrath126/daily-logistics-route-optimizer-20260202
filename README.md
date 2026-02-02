
# LOGISTICS ROUTE OPTIMIZER

A high-performance interactive visualization tool for supply chain logistics pathfinding using the A* algorithm.

## Live Demo
🚀 [View Live Deployment](https://2026-02-02-logistics-route-optimizer-hgfexdqr5.vercel.app)

## About
LogiPath is a high-performance web application designed to simulate and visualize supply chain routing logistics. It demonstrates the implementation of the A* search algorithm to find the most cost-effective path between two nodes in a grid-based environment. The tool accounts for variables such as impassable terrain (walls) and high-traffic zones (weighted nodes) to calculate optimal delivery routes in real-time.

## Features
- **Interactive Grid System**: Dynamic grid generation with draggable draw controls for barriers and weights.
- **Heuristic Pathfinding**: Implementation of the A* algorithm using Manhattan distance heuristics for optimal performance.
- **Weighted Terrain**: Support for 'High Traffic' zones that increase travel cost, simulating real-world traffic congestion.
- **Real-time Visualization**: Step-by-step visual feedback of the open set exploration and closed set determination.
- **Performance Metrics**: Live tracking of visited nodes and path cost calculations.

## Tech Stack
- HTML5, Tailwind CSS, Vanilla JavaScript
- Deployment: Vercel
  