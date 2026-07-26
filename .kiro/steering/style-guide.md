# Garden Restorer - Style Guide

## Tech Stack
- **HTML5** for semantic structure
- **CSS3** with modern features (grid, flexbox, animations, variables)
- **Vanilla JavaScript** (ES2020+) - no frameworks

## Project Structure
Single-file structure: `index.html` containing all HTML, CSS, and JS

## Development Patterns

### Code Organization
- IIFE pattern for JavaScript to avoid global scope pollution
- Game state encapsulated in `Game` class
- Small, focused functions (single responsibility principle)
- Functions should be testable in isolation

### CSS Architecture
- CSS variables for theming (color palette below)
- BEM-like naming for complex components
- Responsive design with media queries
- Smooth animations and transitions for polish
- Use `clamp()` for responsive font sizes
- Backdrop filter for glassmorphism effects

### JavaScript Patterns
- Use async/await for game turn sequencing
- Pure functions for calculations (XP, combos, matches)
- State mutations kept local to Game class
- Array methods for data transformations

## Color Palette
```css
/* Primary palette */
--primary-dark: #1b3a26;
--primary-medium: #3a5a40;
--primary-light: #6b8e3d;
--accent-yellow: #ffd966;
--accent-green: #a8e063;
--accent-pink: #ff8ab3;
--accent-blue: #7ec8e3;

/* Backgrounds */
--bg-gradient-top: #3a5a40;
--bg-gradient-bottom: #1b3a26;
```

## Game Mechanics
- Match-3 style matching logic
- XP system with level thresholds stored in `LEVEL_THRESHOLDS`
- Obstacles: vines (block movement) and stones (HP-based destruction)
- Combo system with tiered feedback
- Hint system with cooldown

## Local Storage
- Record/score persistence
- Player level and XP tracking

## Visual Feedback
- Three-tier combo system (COMBO, SUPER!, AMAZING!, LEGENDARY!)
- Screen shake on high combos
- Floating XP text
- Level up animations with spark effects
- Zone restoration animations

## Accessibility
- Semantic HTML
- Keyboard navigation support where applicable
- High contrast text on backgrounds
- Clear visual indicators for game states
