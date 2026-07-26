# Cozy Match-3 Game Design Patterns

This steering document provides reusable design patterns and requirements for building cozy match-3 style games with satisfying game feel. It follows the EARS (Easy Approach to Requirements Syntax) philosophy for clear, testable specifications.

## Introduction

Cozy match-3 games combine relaxing aesthetics with engaging puzzle mechanics. This document captures patterns from successful games in the genre, covering:

1. **Cozy Design Philosophy** — Creating feelings of safety, abundance, and softness
2. **Match-3 Mechanics** — Core and advanced gameplay patterns
3. **Game Feel ("Juice")** — Techniques for satisfying player feedback
4. **Progression Systems** — Player growth and mastery over time
5. **Ten-Level Progression Template** — A scalable structure for level-based games

---

## 1. Cozy Design Philosophy

Cozy games evoke the fantasy of safety, abundance, and softness. These elements reinforce each other, encouraging intimacy, slower pacing, and authentic, sincere experiences.

### Core Cozy Pillars

| Pillar | Description | Implementation |
|--------|-------------|----------------|
| **Safety** | Minimize risk, danger, and threat | No permadeath, forgiving mechanics, no time pressure |
| **Abundance** | Lower-level needs are met | Generous resources, no scarcity anxiety, rewards are frequent |
| **Softness** | Gentle, comforting stimuli | Muted colors, smooth animations, calming audio |

### EARS Requirements for Cozy Design

#### Ubiquitous Requirements
THE Game SHALL use a color palette with soft, muted tones that avoid high-contrast or jarring combinations.
THE Game SHALL provide ambient background music with a tempo under 90 BPM.
THE Game SHALL display feedback animations with ease-out timing functions for smooth deceleration.

#### State-Driven Requirements
WHILE the player is in a safe zone, THE Game SHALL disable any fail-state mechanics.
WHILE the player has not made a move for 10 seconds, THE Game SHALL display a subtle hint without interrupting gameplay.

#### Event-Driven Requirements
WHEN the player fails a level, THE Game SHALL offer an immediate retry option with no penalty.
WHEN the player opens the game, THE Game SHALL restore the previous session state within 2 seconds.

#### Unwanted Behavior Requirements
IF the player attempts a move that results in no matches, THEN THE Game SHALL provide gentle audio feedback without displaying an error message.

### Cozy Aesthetics Checklist

- **Abundance visual cues**: Plenty of food, warmth, light in visual design
- **Smooth transitions**: Gradient transitions between states, no abrupt changes
- **Protection signals**: Guardians, safe spaces, and gentle guides
- **Focus preservation**: Elimination of interruptions, pressures, and distractions
- **Thresholds**: Clear delineation between cozy and non-cozy spaces (e.g., warm cabin vs. cold outside)

---

## 2. Match-3 Mechanics

Match-3 games center on swapping adjacent items to create rows or columns of three or more matching elements. Beyond this simple core, successful games layer dozens of mechanics to create depth and variety.

### Core Match-3 Loop

```
Swap → Match → Clear → Cascade → Refill → Repeat
```

### Fundamental Mechanics

| Category | Mechanics | Description |
|----------|-----------|-------------|
| **Board State** | Grid size, cell types, portals | 8×8 standard, but 7×7–9×9 range common |
| **Matching** | Basic match (3+), chain reactions, cascades | Combos from falling pieces multiply rewards |
| **Goals** | Collection, clearing, reaching targets | Time-based, move-based, or score-based |
| **Obstacles** | Blockers, layers, immovables | Add strategic depth without overwhelming |

### 45 Common Match-3 Mechanics (Condensed)

#### Obstacle Mechanics

| Mechanic | Behavior | Player Action Required |
|----------|----------|----------------------|
| **Dropping** | Items fall when space opens below | Make matches underneath |
| **Layers** | Cells require multiple matches to clear | Match on cell 1–3 times |
| **Immovable obstacles** | Cannot be matched, removed by adjacent match | Match next to obstacle |
| **Blocked elements** | Cannot move until unblocked by matching | Match with the blocked element |
| **Movable obstacles** | Cannot match but can be swapped | Match next to or move strategically |
| **Growing obstacles** | Expand each turn if not addressed | Match adjacent immediately |
| **Walls** | Block movement between cells | Work around, not removable |
| **Blocks** | Static obstacles blocking bonus elements | Clear path with adjacent matches |

#### Movement Mechanics

| Mechanic | Behavior | Strategic Consideration |
|----------|----------|------------------------|
| **Portals** | Entrance/exit pairs transport items | Plan for distant connections |
| **Conveyors** | Moving bands shift items each turn | Anticipate movement timing |
| **Spreading coat** | Special layer spreads to adjacent cells on match | Control spread pattern |

#### Collection Mechanics

| Mechanic | Behavior | Goal Type |
|----------|----------|-----------|
| **Character up** | Characters rise one cell per turn | Collect before escape |
| **Items under layer** | Large items covered by elements | Clear covering layer |
| **Moving characters under layer** | Characters move under covering | Clear layer to catch |
| **Creating chain** | Build from immovable base element | Form connected groups |

#### Combat Mechanics

| Mechanic | Behavior | Interaction |
|----------|----------|-------------|
| **Boss** | Take damage from specific matches | Match damaging elements |
| **PVE battle** | Turn-based competition with opponent | Reach goal first |
| **Cannons** | Add +1 multiplier to row/column elements | Position strategically |

### EARS Requirements for Match-3 Mechanics

#### Ubiquitous Requirements
THE Game SHALL maintain a board state where every cell contains exactly one item or obstacle.
THE Game SHALL detect matches of three or more identical items in horizontal or vertical lines.

#### Event-Driven Requirements
WHEN the player swaps two adjacent items, THE Game SHALL check for matches and, IF a match exists, clear matched items and cascade remaining items downward.
WHEN items are cleared from the board, THE Game SHALL refill empty cells from the top with new randomly selected items.
WHEN cascading items create new matches, THE Game SHALL automatically clear those matches and apply combo multipliers.

#### State-Driven Requirements
WHILE obstacles exist on the board, THE Game SHALL prevent matching or movement according to obstacle rules.
WHILE the move counter is greater than zero and goals are incomplete, THE Game SHALL accept player input for swaps.

#### Unwanted Behavior Requirements
IF the player attempts to swap non-adjacent items, THEN THE Game SHALL reject the input without consuming a move.
IF no valid moves exist on the board, THEN THE Game SHALL automatically reshuffle or trigger the hint system within 3 seconds.

---

## 3. Game Feel ("Juice")

Game feel is the visceral sensation of interacting with a game — the collection of details that make actions feel responsive, impactful, and satisfying. The term "juice" refers to excessive positive feedback that amplifies the player's sense of agency.

### Core Elements of Juice

| Element | Purpose | Implementation |
|---------|---------|----------------|
| **Immediate Response** | Acknowledge input instantly | Visual/audio feedback within 1 frame |
| **Exaggerated Feedback** | Amplify impact beyond realism | Screen shake, particle bursts, sound layers |
| **Multi-Sensory Layering** | Reinforce across channels | Visual + audio + haptic synchronized |
| **Contrast** | Make important moments stand out | Reserve big effects for key actions |

### Juice Techniques by Category

#### Screen Shake

**Purpose**: Communicate impact and weight  
**Key Principles**:
- Duration: 0.1–0.3 seconds maximum
- Decay: Strongest at start, fades quickly
- Proportionality: Larger actions = larger shake
- Directionality: Shake away from impact point

**EARS Requirements**:
WHEN the player achieves a combo of 4 or more matches, THE Game SHALL apply screen shake with intensity proportional to combo size and duration under 300ms.
IF the player has reduced motion settings enabled, THEN THE Game SHALL disable screen shake or reduce intensity by 80%.

#### Particle Effects

**Purpose**: Visualize action and reward without text  
**Common Uses**: Dust clouds, sparks, trails, explosions, debris  
**Implementation Principles**:
- Emit from action point
- Velocity matches action direction
- Fade out smoothly (never pop)
- Vary size, rotation, lifetime slightly
- Apply physics sparingly (gravity, bounce)

**EARS Requirements**:
WHEN items are matched, THE Game SHALL emit particle effects from cleared positions with colors matching the cleared item type.
WHEN the player completes a level, THE Game SHALL display celebration particles for at least 1.5 seconds.

#### Sound Design

**Purpose**: Provide audio feedback players feel more than consciously notice  
**Essential Sound Categories**:
- Movement: footsteps, jumps, lands
- Combat/Action: hits, blocks, swings
- UI: clicks, transitions, errors
- Feedback: pickups, achievements, level complete

**Sound Juice Techniques**:
- Layer multiple sounds (thud + crack + whoosh)
- Randomize pitch ±5% to avoid repetition
- Use bass for weight, treble for sharpness
- Duck background audio during key moments
- Add subtle reverb for spatial context

**EARS Requirements**:
WHEN the player makes a successful match, THE Game SHALL play a sound with pitch randomized within ±5% of the base frequency.
WHEN the player achieves a combo, THE Game SHALL layer multiple synchronized sounds to create impact weight.

#### Animation Polish

**Traditional Animation Principles Applied**:

| Principle | Application |
|-----------|-------------|
| **Squash & Stretch** | Items compress on impact, stretch on fast movement |
| **Anticipation** | Small reverse motion before major action |
| **Follow-Through** | Elements continue moving slightly after action stops |
| **Ease In/Out** | Accelerate into movement, decelerate out of it |

**EARS Requirements**:
WHEN an item is selected, THE Game SHALL scale the item to 110% of original size within 100ms using an ease-out curve.
WHEN an item is cleared from the board, THE Game SHALL animate the item with scale and opacity transitions over 200ms.

#### Timing and Easing

**Hitstop/Freeze Frames**: Pause game for 1–3 frames on big impacts  
**Easing Functions**:
- **Ease Out**: Fast start, slow end (natural deceleration)
- **Ease In**: Slow start, fast end (building momentum)
- **Ease In-Out**: Slow start, fast middle, slow end (smooth)
- **Bounce/Elastic**: Overshoots then settles (playful)

**Synchronization Rule**: Visual effects, sound, and shake must hit at the exact same frame.

**EARS Requirements**:
WHEN the player achieves a 5+ combo, THE Game SHALL apply a 2-frame hitstop before continuing gameplay.
WHEN animations are triggered, THE Game SHALL synchronize visual, audio, and haptic feedback within 1 frame.

### Implementation Order

1. **Core mechanics first**: Ensure movement and interaction work correctly
2. **Sound second**: Add placeholder audio to reveal timing issues
3. **Screen shake and hitstop third**: These affect game feel timing
4. **Particles and visual effects fourth**: Enhance what's already working
5. **Iterate and reduce**: Remove what doesn't add value

---

## 4. Progression Systems

Progression systems shape what players pursue, how they improve, and why they return. They structure play, establish reward criteria, and create forward momentum.

### Progression Taxonomy

| Type | Description | Examples |
|------|-------------|----------|
| **Skill-based** | Player ability improves with practice | Match prediction, combo planning |
| **XP-based** | Accumulated points unlock rewards | Level thresholds, rank systems |
| **Item-based** | Collectibles and equipment progression | Power-ups, cosmetics |
| **Narrative** | Story advancement | Zone restoration, character arcs |
| **Social** | Community and competition | Leaderboards, co-op |
| **Hybrid** | Multiple systems combined | XP + items + narrative |

### Core Loop Structure

```
Action → Reward → Progression → New Goal → Action
```

### XP and Level Design

**Level Threshold Strategy**:
- Early levels: Quick wins to establish engagement
- Mid levels: Steady, visible progress
- Late levels: Longer investment, meaningful milestones

**EARS Requirements for XP Systems**:
THE Game SHALL maintain a persistent player level that increases when accumulated XP exceeds defined thresholds.
WHEN the player gains XP, THE Game SHALL display floating XP text at the action location for 1.5 seconds.
WHEN the player reaches a new level, THE Game SHALL display a level-up animation within 500ms of threshold crossing.

### Combo and Multiplier Systems

**Combo Tiers** (escalating feedback):

| Tier | Trigger | Feedback Level |
|------|---------|----------------|
| **Combo** | 2 matches in cascade | Basic |
| **Super** | 3–4 matches | Moderate (sound + particles) |
| **Amazing** | 5–6 matches | High (screen shake + larger particles) |
| **Legendary** | 7+ matches | Maximum (all effects + special animation) |

**EARS Requirements**:
WHEN cascading matches occur, THE Game SHALL calculate the combo tier based on total matches and display the corresponding tier label.
IF the combo reaches the "Legendary" tier, THEN THE Game SHALL apply maximum visual feedback including screen shake, particles, and a special sound effect.

### Reward Structures

**Intermittent Reinforcement**: Variable rewards maintain engagement better than predictable ones.  
**Pinch Points**: Occasional difficult levels create contrast and highlight skill growth.  
**Recovery Flow**: After difficult levels, provide easier levels to restore positive momentum.

---

## 5. Ten-Level Progression Template

This template provides a scalable structure for level-based match-3 games with progressive difficulty.

### Level Configuration Schema

```javascript
{
  targets: { [emoji]: quantity },  // Collection goals
  moves: number,                   // Available moves
  zone: number,                    // Associated zone/story
  obstacles: {                     // Optional obstacle config
    vines: number,                 // Blocking elements
    stones: number,                // HP-based blockers
    stoneHP: number                // Hits required per stone
  }
}
```

### Difficulty Escalation Patterns

#### Collection Target Progression

| Levels | Item Types | Per-Type Quantity | Total Quantity |
|--------|-----------|-------------------|----------------|
| 1–3 | 2 types | 10–14 each | 20–28 |
| 4–6 | 3 types | 14–18 each | 42–54 |
| 7–9 | 4 types | 18–20 each | 72–80 |
| 10 | 5 types | 20 each | 100 |

#### Move Budget Progression

| Level Range | Moves | Trend |
|-------------|-------|-------|
| 1 | 25 | Starting buffer |
| 2–4 | 24–22 | Gentle reduction |
| 5–7 | 22–20 | Moderate tightening |
| 8–10 | 20–18 | Strategic constraint |

#### Obstacle Escalation

| Levels | Vines | Stones | Stone HP | Threat Level |
|--------|-------|--------|----------|--------------|
| 1 | 0 | 0 | — | None |
| 2–4 | 3–5 | 2–4 | 1 | Low |
| 5–7 | 5–7 | 4–6 | 2 | Moderate |
| 8–10 | 7–10 | 6–8 | 3 | High |

### EARS Requirements for Ten-Level Progression

#### Ubiquitous Requirements
THE Game SHALL define exactly 10 level configurations with increasing difficulty.
THE Game SHALL define exactly 10 zones with unique names, icons, and visual themes.

#### Event-Driven Requirements
WHEN the player completes level `n` where `n < 10`, THE Game SHALL advance to level `n + 1`.
WHEN the player completes level 10, THE Game SHALL trigger the victory sequence.

#### State-Driven Requirements
WHILE the player is on level `n`, THE Game SHALL enforce the move limit defined for level `n`.
WHILE all zones are not yet restored, THE Game SHALL continue level progression without displaying victory.

#### Unwanted Behavior Requirements
IF the player exhausts moves before completing level goals, THEN THE Game SHALL display a loss modal with retry option.
IF the player completes a level, THEN THE Game SHALL set the associated zone's restored state to `true`.

### Victory and Completion

**Victory Condition**: All 10 zones restored  
**Victory Feedback**:
- Display all restored zones in preview
- Play celebration animation
- Offer restart with "Begin Anew" option

**EARS Requirements**:
WHEN all 10 zones are restored, THE Game SHALL display the victory modal within 1 second.
WHEN the player clicks "Begin Anew", THE Game SHALL reset all zones to blighted state and restart at level 1.

---

## 6. Accessibility Considerations

### Visual Accessibility

- High contrast text on all backgrounds
- Color-blind friendly palette (don't rely solely on color)
- Clear visual indicators for all game states
- Scalable UI elements

### Motor Accessibility

- Generous touch/click targets (minimum 44×44px)
- Forgiving timing windows
- Alternative input methods where possible
- Hint systems with reasonable cooldowns

### Cognitive Accessibility

- Clear, simple language
- Optional tutorials
- Forgiving failure states
- No time pressure (unless core to experience)

### EARS Requirements
WHERE reduced motion settings are enabled, THE Game SHALL disable or significantly reduce all animation effects.
WHERE high contrast mode is enabled, THE Game SHALL apply high contrast color variants to all text and interactive elements.

---

## 7. Implementation Checklist

Use this checklist when implementing a cozy match-3 game:

### Cozy Foundation
- [ ] Safety: No punishing fail states or time pressure
- [ ] Abundance: Generous resources and rewards
- [ ] Softness: Muted colors, smooth animations, calm audio

### Core Match-3
- [ ] Grid with configurable size
- [ ] Swap detection for adjacent items
- [ ] Match detection (3+ in line)
- [ ] Cascade and refill logic
- [ ] Win/lose condition checking

### Game Feel
- [ ] Immediate visual feedback on all inputs
- [ ] Particle effects on matches
- [ ] Sound effects with pitch variation
- [ ] Screen shake on high combos (with reduce-motion option)
- [ ] Smooth easing on all animations
- [ ] Synchronized audio/visual feedback

### Progression
- [ ] XP system with thresholds
- [ ] Level configurations with increasing difficulty
- [ ] Combo/multiplier system
- [ ] Narrative or thematic progression (zones, story)

### Polish
- [ ] Anticipation animations before actions
- [ ] Follow-through animations after actions
- [ ] Hitstop on high-impact events
- [ ] Tiered feedback for combo levels
- [ ] Victory celebration sequence

---

## References

- Project Horseshoe 2017: "Designing for Coziness" — Safety, abundance, softness framework
- "Juice It or Lose It" (GDC 2012) — Jonasson & Purho's seminal talk on game feel
- "45 Match-3 Mechanics" — Comprehensive mechanics taxonomy from top-grossing games
- "Game Feel and Juice: The Complete Guide" — Implementation-focused guide to polish
- EARS Notation (Mavin et al., 2009) — Structured requirements syntax for clear specifications

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-07-26 | Initial steering document creation |

