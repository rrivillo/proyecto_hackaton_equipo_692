# 🌳 Garden Restorer

**Restaurador del Jardín** · A match-3 puzzle game where you heal a corrupted garden, one zone at a time.

---

## 🎮 Overview / Descripción General

**English**

Garden Restorer is a browser-based match-3 puzzle game built with modern web technologies. Players complete levels by matching items, clearing obstacles, and restoring 10 unique garden zones. The game features an XP-based progression system, combo mechanics, leaderboards, and persistent progress.

**Español**

Garden Restorer es un juego de puzzle match-3 basado en navegador, construido con tecnologías web modernas. Los jugadores completan niveles combinando elementos, eliminando obstáculos y restaurando 10 zonas únicas del jardín. El juego incluye un sistema de progresión basado en XP, mecánicas de combos, tablas de clasificación y progreso persistente.

---

## 🕹️ Gameplay / Jugabilidad

### Objective / Objetivo
- Match 3 or more identical items to collect them and meet level targets
- Combinar 3 o más elementos idénticos para recolectarlos y cumplir los objetivos del nivel

### Mechanics / Mecánicas

| Feature | Description / Descripción |
|---------|---------------------------|
| **Match-3** | Swap adjacent items to create matches of 3+ identical elements |
| **Combos** | Chain reactions trigger combo multipliers (COMBO → SUPER! → AMAZING! → LEGENDARY!) |
| **Obstacles** | Thorny Vines (🌿) block movement; Blight Stones (🪨) require multiple hits to destroy |
| **XP System** | Earn XP from matches and combos to level up your player profile |
| **10 Zones** | Progress through 10 unique garden zones, each with increasing difficulty |
| **Leaderboard** | Compete for top scores globally |

**Español**

| Característica | Descripción |
|----------------|-------------|
| **Match-3** | Intercambia elementos adyacentes para crear coincidencias de 3+ elementos idénticos |
| **Combos** | Las reacciones en cadena activan multiplicadores de combo (COMBO → SUPER! → AMAZING! → LEGENDARY!) |
| **Obstáculos** | Enredaderas espinosas (🌿) bloquean el movimiento; Piedras de corrupción (🪨) requieren múltiples golpes para destruir |
| **Sistema XP** | Gana XP de coincidencias y combos para subir de nivel tu perfil de jugador |
| **10 Zonas** | Progresa a través de 10 zonas únicas del jardín, cada una con dificultad creciente |
| **Tabla de clasificación** | Compite por las puntuaciones más altas a nivel global |

### Garden Zones / Zonas del Jardín

1. 🌳 Ancient Tree / Árbol Ancestral
2. 🍄 Mushroom Circle / Círculo de Hongos
3. 🌸 Flower Bed / Jardín de Flores
4. 🌱 Seedling Grove / Bosquecillo de Brotes
5. 💎 Crystal Spring / Manantial Cristalino
6. 🏛️ Mossy Ruins / Ruinas Musgosas
7. ✨ Firefly Hollow / Claro de Luciérnagas
8. 🌑 Thornveil Passage / Pasaje del Velo de Espinas
9. ☀️ Sun Terrace / Terraza Solar
10. 🌺 Bloom Nexus / Nexo de la Floración

---

## 🛠️ Tech Stack / Tecnologías

- **Frontend**: Next.js 14, React 18
- **Backend**: Next.js API Routes
- **Database**: Amazon DynamoDB (via OneTable ORM)
- **Styling**: CSS3 with modern features (Grid, Flexbox, CSS Variables, Animations)
- **Sound Effects**: jsfxr (procedural audio generation)
- **Deployment**: Vercel / AWS Amplify ready

---

## 📁 Project Structure / Estructura del Proyecto

```
garden-restorer/
├── src/
│   ├── app/
│   │   ├── api/           # API routes for database operations
│   │   │   ├── db/        # Database initialization
│   │   │   ├── leaderboard/
│   │   │   ├── player/    # Player progress endpoints
│   │   │   └── session/   # Game session tracking
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   ├── components/
│   │   ├── Game.jsx       # Main game component
│   │   ├── GameBoard.jsx
│   │   ├── GardenSidebar.jsx
│   │   ├── Header.jsx
│   │   ├── Modal.jsx
│   │   ├── StatsBar.jsx
│   │   └── TopScores.jsx
│   └── lib/
│       ├── constants.js   # Game configuration (levels, zones, obstacles)
│       ├── gameEngine.js  # Core game logic
│       ├── gameUtils.js   # XP calculations, combo tiers
│       ├── sfx.js         # Sound effect utilities
│       └── db/            # Database client and services
├── scripts/
│   ├── init-db.mjs        # Initialize database tables
│   └── clear-db.mjs       # Clear database (dev utility)
└── package.json
```

---

## 🚀 Getting Started / Inicio Rápido

### Prerequisites / Requisitos Previos

- Node.js 18+
- npm or pnpm

### Installation / Instalación

```bash
# Clone the repository
git clone <repository-url>
cd garden-restorer

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Configure your DynamoDB credentials in .env

# Initialize the database (local development)
npm run db:init

# Start development server
npm run dev
```

### Environment Variables / Variables de Entorno

| Variable | Description |
|----------|-------------|
| `AWS_REGION` | AWS region for DynamoDB |
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `DYNAMODB_ENDPOINT` | (Optional) Custom DynamoDB endpoint for local development |

---

## 📊 Database Schema / Esquema de Base de Datos

The game uses DynamoDB with the following models:

| Model | Purpose |
|-------|---------|
| `User` | Player profile information |
| `GameProgress` | Player level, XP, zones restored |
| `GameSession` | Individual play session data |
| `LeaderboardScore` | Global leaderboard entries |

---

## 🎨 Design Features / Características de Diseño

- **Responsive design** with modern CSS Grid and Flexbox
- **Glassmorphism effects** with backdrop filters
- **Smooth animations** for matches, combos, and level transitions
- **Screen shake** for high-tier combos
- **Floating XP indicators** for feedback
- **Accessibility**: Semantic HTML, high contrast text, keyboard support

---

## 📝 Development Scripts / Scripts de Desarrollo

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Start production server
npm run db:init   # Initialize database tables
npm run db:clear  # Clear all database data
```

---

## 📜 License / Licencia

This project is private and proprietary.

---

## 👥 Contributors / Contribuidores

Built with 💚 for the AWS GameDay Hackathon.

Desarrollado con 💚 para el Hackathon de AWS GameDay.
