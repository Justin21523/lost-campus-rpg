# Lost Campus RPG

A structured mission-based role-playing game set within a sprawling 3D high school campus. Experience a detailed simulation of student life combined with a phased objective system that drives a deep, evolving narrative.

## 🌟 Overview

**Lost Campus RPG** is an exploration-heavy experience where players balance daily academic life with complex mission chains. Built on a robust phased progression architecture, the game challenges players to complete specific objectives, unlock new campus areas, and interact with a dynamic cast of characters.

## 🚀 Key Features

- **Phased Mission System:** Progression is driven by a multi-stage objective system. Complete specific tasks to advance through narrative chapters and unlock new game mechanics.
- **Detailed 3D Environment:** Explore a fully realized high school campus with interactive classrooms, outdoor sports fields, and hidden regions, all rendered with a high-fidelity 3D engine.
- **Dynamic Questing:** Engage in a variety of quest types, from social interactions and academic challenges to tactical investigations. Quests are generated and managed by a sophisticated backend logic.
- **Life Simulation Mechanics:** Manage your daily schedule, build relationships with NPCs, and improve your character's attributes through various campus activities.
- **Advanced Interaction Engine:** A custom-built reaction system allows for deep interaction with world objects and NPCs, making the campus feel reactive and alive.
- **Objective-Driven Exploration:** Navigate through procedurally assisted levels where each "phase" introduces new challenges and rewards.

## 🛠️ Technology Stack

### Frontend
- **Engine:** React 19 + React Three Fiber (Three.js)
- **Physics:** Rapier (@react-three/rapier)
- **State Management:** Zustand
- **Styling:** Tailwind CSS

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **Logic:** Custom mission director and objective evaluation engine.
- **Validation:** Pydantic for strict data integrity.

## 📂 Project Structure

- `src/`: Main frontend codebase.
  - `game/`: Core systems (Rendering, Physics, Interaction).
  - `stores/`: Reactive state management for missions and player data.
  - `data/`: Definitions for areas, quests, and campus entities.
  - `ui/`: High-performance React HUD and menu interfaces.
- `server/`: Backend services for mission orchestration.
  - `prompts/`: Templates for dynamic objective generation.
- `docs/`: Technical architecture and system design.
- `maps/`: Environment data and layout definitions.

## 🚦 Getting Started

### Prerequisites
- Node.js (v20+)
- Python 3.10+

### Installation

1. **Frontend:**
   ```bash
   npm install
   npm run dev
   ```

2. **Backend:**
   ```bash
   cd server
   pip install -r requirements.txt
   python main.py
   ```

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
*Developed by the Lost Campus Team.*
