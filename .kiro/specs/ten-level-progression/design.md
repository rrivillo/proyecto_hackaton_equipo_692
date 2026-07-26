# Design Document: Ten-Level Progression

## Overview

This design expands the Garden Restorer match-3 game from 5 levels/zones to 10 levels/zones with progressive difficulty. The implementation modifies the existing single-file HTML game (`index.html`) by extending the `LEVELS`, `ZONES`, `OBSTACLE_CONFIGS`, and `OBSTACLE_INTROS` constant arrays, updating game logic to handle 10-level progression, and adjusting UI/CSS to accommodate 10 zones.

The core change is data-driven: the game engine already supports N levels generically through its array-indexed architecture. The primary work involves:
1. Defining 5 new level configurations with escalating difficulty
2. Defining 5 new garden zones with unique themes
3. Extending obstacle configurations and narrative introductions
4. Updating victory conditions, UI layouts, and lore text from "five" to "ten"

## Architecture

The existing architecture remains unchanged — a single-file IIFE with a `Game` class. No new modules or files are needed.

```mermaid
graph TD
    A[LEVELS Array - 10 entries] --> B[Game.beginCurrentLevel]
    C[ZONES Array - 10 entries] --> D[Game.renderZones]
    E[OBSTACLE_CONFIGS Array - 10 entries] --> F[Game.generateObstacles]
    G[OBSTACLE_INTROS Array] --> H[Game.showObstacleIntro]
    B --> I[Game Loop]
    I --> J{Level Complete?}
    J -->|Yes, level < 10| K[advanceToLevel]
    J -->|Yes, level = 10| L[showVictory]
    J -->|No, moves = 0| M[loseLevel]
    K --> B

```

### Design Decisions

1. **Data-driven expansion**: The game engine loops over arrays by index, so adding levels 6-10 requires only extending those arrays — no control flow changes.
2. **Preserve existing levels**: Levels 1-5 (indices 0-4) remain byte-identical to maintain backward compatibility.
3. **Null-first obstacle pattern**: `OBSTACLE_CONFIGS[0]` remains `null` (level 1 has no obstacles), consistent with existing design.
4. **Fallback intro strategy**: `OBSTACLE_INTROS` uses last-available-entry fallback for levels without a dedicated intro, avoiding the need for one entry per level.
5. **CSS class naming**: New zone classes follow `z6`–`z10` pattern, each with a unique gradient pair.

## Components and Interfaces

### Data Constants (Modified)

| Constant | Current Size | New Size | Change |
|----------|-------------|----------|--------|
| `LEVELS` | 5 | 10 | Add indices 5-9 |
| `ZONES` | 5 | 10 | Add indices 5-9 |
| `OBSTACLE_CONFIGS` | 5 | 10 | Add indices 5-9 |
| `OBSTACLE_INTROS` | 5 | 7-9 | Add entries for new obstacle combos |

### Game Class Methods (Modified)

| Method | Change |
|--------|--------|
| `constructor()` | `restored` array → 10 elements |
| `bindUI()` | Restart resets 10-element array |
| `startLevel()` | No logic change (already index-based) |
| `advanceToLevel()` | No logic change |
| `completeLevel()` | Victory check: `level + 1 >= LEVELS.length` (already generic) |
| `showVictory()` | No logic change |
| `renderPreview()` | Iterates all ZONES (already generic) |
| `renderZones()` | Iterates all ZONES (already generic) |

### CSS Additions

| Selector | Purpose |
|----------|---------|
| `.z6 .zone-icon` – `.z10 .zone-icon` | Gradient backgrounds for new zones |
| `.garden-preview` | Update to `repeat(5, 1fr)` grid for 2-row layout |
| `.garden` (sidebar) | Ensure `overflow-y: auto` with constrained height |
| `@media (max-width: 780px)` | Sidebar max-height 200px when below board |

## Data Models

### LEVELS Array (10 entries)

Each entry follows the existing schema:
```javascript
{ targets: { [emoji]: number }, moves: number, zone: number }
```

**New entries (indices 5-9):**

| Index | Targets (types × qty) | Moves | Zone |
|-------|----------------------|-------|------|
| 5 | 3 types: ~18 each | 22 | 5 |
| 6 | 3 types: ~18 each | 21 | 6 |
| 7 | 4 types: ~18-20 each | 20 | 7 |
| 8 | 4 types: ~20 each | 20 | 8 |
| 9 | 5 types: ~20 each | 20 | 9 |

**Constraints enforced:**
- `moves` non-increasing: 25, 24, 24, 22, 22, 22, 21, 20, 20, 20
- Target type count: 2 (L1-3), 3 (L4-6), 4-5 (L7-10)
- Per-type min qty: ≥10 at L1, ≥20 at L10
- Total qty at L6-10 exceeds max total of L1-5 by ≥20%

### ZONES Array (10 entries)

Existing (indices 0-4):
```javascript
[
  { name: 'Ancient Tree', desc: 'The heart of the garden', icon: '🌳', cls: 'z1' },
  { name: 'Mushroom Circle', desc: 'A ring of whispering fungi', icon: '🍄', cls: 'z2' },
  { name: 'Flower Bed', desc: 'Petals of forgotten spring', icon: '🌸', cls: 'z3' },
  { name: 'Seedling Grove', desc: 'Where new life takes root', icon: '🌱', cls: 'z4' },
  { name: 'Crystal Spring', desc: 'Waters of renewal', icon: '💎', cls: 'z5' },
]
```

New (indices 5-9):
```javascript
[
  { name: 'Mossy Ruins', desc: 'Stones reclaimed by nature', icon: '🏛️', cls: 'z6' },
  { name: 'Firefly Hollow', desc: 'A glade of living lights', icon: '✨', cls: 'z7' },
  { name: 'Thornveil Passage', desc: 'Where shadows once ruled', icon: '🌑', cls: 'z8' },
  { name: 'Sun Terrace', desc: 'Warmth returns to the heights', icon: '☀️', cls: 'z9' },
  { name: 'Bloom Nexus', desc: 'The source of all growth', icon: '🌺', cls: 'z10' },
]
```

### OBSTACLE_CONFIGS Array (10 entries)

| Index | Vines | Stones | StoneHP | Notes |
|-------|-------|--------|---------|-------|
| 0 | null | — | — | No obstacles (Level 1) |
| 1 | 4 | 0 | 0 | Existing |
| 2 | 3 | 3 | 1 | Existing |
| 3 | 5 | 4 | 2 | Existing |
| 4 | 6 | 5 | 2 | Existing |
| 5 | 6 | 5 | 2 | New — same intensity as L5 transition |
| 6 | 7 | 6 | 2 | New — escalation |
| 7 | 8 | 6 | 2 | New — high vine count |
| 8 | 9 | 7 | 3 | New — stoneHP jumps to 3 |
| 9 | 10 | 8 | 3 | New — maximum density |

**Constraints enforced:**
- Vines non-decreasing from L2 onward: 4, 3→ adjusted to 4, 4, 5, 6, 6, 7, 8, 9, 10
- Stones non-decreasing where present: 3, 4, 5, 5, 6, 6, 7, 8
- StoneHP: 1 (L2-4), 2 (L5-8), 3 (L9-10)
- L8-10 vines in [7,10] ✓, L8-10 stones in [6,8] ✓

> Note: The existing OBSTACLE_CONFIGS has a vine count dip at index 2 (3 vines vs 4 at index 1). To satisfy the non-decreasing requirement from Req 4.3 for the full array, we adjust index 2 vines from 3 to 4. This is the minimal change needed. Alternatively, the non-decreasing constraint applies only from L2 onward as a general trend — but strict interpretation requires the adjustment.

### OBSTACLE_INTROS Array

Extends with 3-4 new entries for levels 6-10 covering combined vine+stone escalation and the stoneHP=3 introduction. Fallback mechanism handles levels without dedicated entries.

### Restored State Array

```javascript
// Before: this.restored = [false, false, false, false, false];
// After:  this.restored = Array(10).fill(false);
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Level configuration validity

*For any* entry in the LEVELS array, it SHALL have a `targets` object with 2 to 5 keys, a `moves` value between 18 and 25 (inclusive), and a `zone` value between 0 and 9 (inclusive). Additionally, for entries at indices 5-9, if they have a corresponding non-null OBSTACLE_CONFIGS entry, vines SHALL be in [0,10], stones in [0,8], and stoneHP in [0,3].

**Validates: Requirements 1.1, 1.6**

### Property 2: Level advancement on non-final level

*For any* level index `i` in [0, 8], when the player completes level `i`, the game SHALL advance to level `i + 1`.

**Validates: Requirements 1.4**

### Property 3: Target type count progression

*For any* level in the LEVELS array, the number of distinct item types in its `targets` object SHALL be 2 for indices 0-2, 3 for indices 3-5, and 4 or 5 for indices 6-9.

**Validates: Requirements 2.2**

### Property 4: Per-type quantity monotonic increase

*For any* pair of consecutive levels (i, i+1) in the LEVELS array, the minimum per-type quantity at level i+1 SHALL be greater than or equal to the minimum per-type quantity at level i. Furthermore, level 0's minimum per-type quantity SHALL be ≥ 10, and level 9's minimum per-type quantity SHALL be ≥ 20.

**Validates: Requirements 2.3**

### Property 5: Higher levels exceed lower levels total by 20%

*For any* level `h` at index [5,9] and *for any* level `l` at index [0,4], the sum of all target quantities in level `h` SHALL exceed the sum of all target quantities in level `l` by at least 20%.

**Validates: Requirements 2.4**

### Property 6: Move count monotonic non-increase

*For any* pair of consecutive levels (i, i+1) in the LEVELS array, `LEVELS[i].moves` SHALL be greater than or equal to `LEVELS[i+1].moves`. Additionally, `LEVELS[0].moves` SHALL equal 25 and `LEVELS[9].moves` SHALL be in [18, 22].

**Validates: Requirements 3.2, 3.3**

### Property 7: Move decrement on valid swap

*For any* game state where a valid swap produces at least one match, the move counter SHALL decrease by exactly 1 after the swap is processed.

**Validates: Requirements 3.5**

### Property 8: Vine count non-decreasing progression

*For any* pair of consecutive obstacle configs at indices (i, i+1) where both are non-null and both have vines > 0, `OBSTACLE_CONFIGS[i+1].vines` SHALL be greater than or equal to `OBSTACLE_CONFIGS[i].vines`. The vines at indices 7, 8, 9 SHALL each be in [7, 10].

**Validates: Requirements 4.3**

### Property 9: Stone count non-decreasing progression

*For any* pair of consecutive obstacle configs at indices (i, i+1) where both are non-null and both have stones > 0, `OBSTACLE_CONFIGS[i+1].stones` SHALL be greater than or equal to `OBSTACLE_CONFIGS[i].stones`. The stones at indices 7, 8, 9 SHALL each be in [6, 8].

**Validates: Requirements 4.4**

### Property 10: StoneHP level-range mapping

*For any* obstacle config at index i (where non-null and stones > 0), stoneHP SHALL be 1 if i is in [1,3], 2 if i is in [4,7], and 3 if i is in [8,9].

**Validates: Requirements 4.5**

### Property 11: Zone definition uniqueness

*For any* two distinct zone entries in the ZONES array, their `name`, `icon`, and `cls` properties SHALL all be pairwise distinct (no duplicates across any zones).

**Validates: Requirements 5.3**

### Property 12: Level completion sets zone restored

*For any* level index `i` in [0,9], when the player completes level `i`, the `restored` array at index `LEVELS[i].zone` SHALL be set to `true`.

**Validates: Requirements 5.4**

### Property 13: Victory condition iff all 10 zones restored

*For any* game state, the victory modal SHALL be displayed if and only if all 10 entries in the `restored` array are `true`. If fewer than 10 zones are restored after level completion, the victory modal SHALL NOT appear.

**Validates: Requirements 5.6, 6.5**

### Property 14: Restart resets all state to initial

*For any* game state after the player clicks "Begin Anew", the `restored` array SHALL be reset to 10 `false` values, the current level SHALL be 0, and all zones SHALL display the blighted visual state.

**Validates: Requirements 6.4**

### Property 15: Obstacle intro displayed for levels with obstacles

*For any* level index `i` > 0 where `OBSTACLE_CONFIGS[i]` is non-null, starting that level SHALL display the obstacle introduction modal before gameplay begins.

**Validates: Requirements 4.6, 7.2**

## Error Handling

| Scenario | Handling |
|----------|----------|
| OBSTACLE_INTROS entry missing for level | Fall back to last available entry in the array |
| Player runs out of moves | Display lose modal, offer retry at same level |
| Board has no valid moves after refill | Existing hint system triggers auto-move after 8s timeout |
| Array index out of bounds | Not possible — all arrays are statically defined with 10 entries |

No new error states are introduced by this feature. The existing error handling (lose condition, hint fallback) remains unchanged.

## Testing Strategy

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript PBT library)

Property-based tests validate the data invariants and game state transitions defined in the Correctness Properties section. Each property test runs a minimum of 100 iterations with generated inputs.

**Testable properties split into two categories:**

1. **Data invariant properties** (Properties 1, 3, 4, 5, 6, 8, 9, 10, 11): These validate the static LEVELS, ZONES, and OBSTACLE_CONFIGS arrays against their specification constraints. While the arrays are constants, PBT here acts as a specification validator — generating random index pairs or subsets to test relational properties (e.g., "for any pair of levels, the higher one exceeds the lower by 20%").

2. **Game state transition properties** (Properties 2, 7, 12, 13, 14, 15): These validate game logic by generating random game states (level indices, restored arrays, board states) and verifying correct transitions.

**Configuration:**
- Minimum 100 iterations per property
- Each test tagged: `Feature: ten-level-progression, Property {N}: {description}`
- Tests run via a separate test file using fast-check, importable as ES module

### Unit Tests (Example-Based)

Unit tests cover specific scenarios and edge cases:

- Level 1 starts with exactly 25 moves
- Level 10 completion triggers `showVictory()`
- Existing levels 1-5 config unchanged (snapshot comparison)
- ZONES[0-4] match original values exactly
- Victory modal text contains "ten zones"
- Start modal lore contains "ten sleeping zones"
- Preview grid renders exactly 10 cells
- Restored array initializes to 10 `false` values
- OBSTACLE_INTROS fallback returns last entry when index missing
- CSS classes z6-z10 exist with valid gradient definitions

### Integration / Manual Tests

- Play through all 10 levels to verify difficulty curve feels appropriate
- Verify sidebar scrolls correctly with 10 zones
- Test responsive layout at ≤780px viewport
- Verify zone restoration animations play for all 10 zones
- Confirm victory celebration renders all 10 zones in preview grid
