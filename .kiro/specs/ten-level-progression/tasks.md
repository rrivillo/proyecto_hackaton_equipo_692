# Implementation Plan: Ten-Level Progression

## Overview

Expand the Garden Restorer game from 5 levels/zones to 10, updating all data arrays, game logic, CSS, and UI to support the full 10-level progression. The implementation is data-driven — extending existing constant arrays and making minimal logic adjustments in the single-file `index.html`.

## Tasks

- [ ] 1. Extend data arrays for 10-level progression
  - [ ] 1.1 Extend LEVELS array from 5 to 10 entries
    - Add entries at indices 5-9 with escalating difficulty
    - Level 6 (index 5): 3 types × ~18 each, 22 moves, zone 5
    - Level 7 (index 6): 3 types × ~18 each, 21 moves, zone 6
    - Level 8 (index 7): 4 types × ~18-20 each, 20 moves, zone 7
    - Level 9 (index 8): 4 types × ~20 each, 20 moves, zone 8
    - Level 10 (index 9): 5 types × ~20 each, 20 moves, zone 9
    - Ensure moves non-increasing: 25, 24, 24, 22, 22, 22, 21, 20, 20, 20
    - Ensure target type count: 2 (L1-3), 3 (L4-6), 4-5 (L7-10)
    - Ensure per-type min qty ≥10 at L1, ≥20 at L10
    - Ensure total qty at L6-10 exceeds max total of L1-5 by ≥20%
    - _Requirements: 1.1, 2.2, 2.3, 2.4, 3.2, 3.3_

  - [ ] 1.2 Extend ZONES array from 5 to 10 entries
    - Preserve existing 5 zones at indices 0-4 unchanged
    - Add 5 new zones at indices 5-9 with unique name, desc, icon, and cls
    - New zones: Mossy Ruins (z6), Firefly Hollow (z7), Thornveil Passage (z8), Sun Terrace (z9), Bloom Nexus (z10)
    - Ensure no duplicate names, icons, or cls values across all 10 entries
    - _Requirements: 5.1, 5.2, 5.3_

  - [ ] 1.3 Extend OBSTACLE_CONFIGS array from 5 to 10 entries
    - Preserve existing entries at indices 0-4
    - Add entries at indices 5-9 with escalating vines, stones, stoneHP
    - Index 5: { vines: 6, stones: 5, stoneHP: 2 }
    - Index 6: { vines: 7, stones: 6, stoneHP: 2 }
    - Index 7: { vines: 8, stones: 6, stoneHP: 2 }
    - Index 8: { vines: 9, stones: 7, stoneHP: 3 }
    - Index 9: { vines: 10, stones: 8, stoneHP: 3 }
    - Ensure vine count non-decreasing, stones non-decreasing where present
    - Ensure stoneHP: 1 (L2-4), 2 (L5-8), 3 (L9-10)
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 1.5, 1.6_

  - [ ] 1.4 Extend OBSTACLE_INTROS array with new narrative entries
    - Add 3-4 new entries for levels 6-10 covering escalated obstacles
    - Each entry: title (≤60 chars), lore (≤300 chars), warning (≤200 chars)
    - Later entries reference combined and stronger threats
    - Ensure progressive threat intensity in lore text
    - _Requirements: 7.1, 7.5_

- [ ] 2. Update game logic for 10-level progression
  - [ ] 2.1 Update Game constructor and state initialization
    - Change `this.restored` initialization from `[false,false,false,false,false]` to `Array(10).fill(false)`
    - _Requirements: 5.7, 8.4_

  - [ ] 2.2 Update `bindUI()` restart handler
    - Change restart reset from 5-element array to `Array(10).fill(false)`
    - _Requirements: 6.4, 5.7_

  - [ ] 2.3 Update `renderPreview()` method for 10 zones
    - Extend the `bgs` mapping object to include z6 through z10 gradient colors
    - Verify that the existing loop over `ZONES.forEach` already handles all entries generically
    - _Requirements: 6.3, 8.2_

  - [ ]* 2.4 Write property tests for data arrays (Properties 1, 3, 4, 5, 6)
    - **Property 1: Level configuration validity** — validate all 10 LEVELS entries have correct target count, moves range, zone range
    - **Property 3: Target type count progression** — 2 types (L1-3), 3 types (L4-6), 4-5 types (L7-10)
    - **Property 4: Per-type quantity monotonic increase** — min qty ≥10 at L1, ≥20 at L10
    - **Property 5: Higher levels exceed lower levels total by 20%** — L6-10 vs L1-5
    - **Property 6: Move count monotonic non-increase** — 25 at L1, [18,22] at L10
    - **Validates: Requirements 1.1, 1.6, 2.2, 2.3, 2.4, 3.2, 3.3**

  - [ ]* 2.5 Write property tests for obstacle arrays (Properties 8, 9, 10)
    - **Property 8: Vine count non-decreasing progression** — vines at L8-10 in [7,10]
    - **Property 9: Stone count non-decreasing progression** — stones at L8-10 in [6,8]
    - **Property 10: StoneHP level-range mapping** — 1 for L2-4, 2 for L5-8, 3 for L9-10
    - **Validates: Requirements 4.3, 4.4, 4.5**

- [ ] 3. Checkpoint - Ensure data arrays and game logic are correct
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Add CSS classes for new zones
  - [ ] 4.1 Add CSS gradient classes z6 through z10
    - Define `.z6 .zone-icon` through `.z10 .zone-icon` with unique linear-gradient backgrounds
    - Use distinct color pairs not duplicating hues from z1-z5
    - Suggested gradients:
      - z6: mossy green-gray (#6b7b4f, #3d4a2e)
      - z7: warm amber-gold (#d4a017, #8b6914)
      - z8: deep purple-slate (#6a4c93, #3a2d5c)
      - z9: sun orange-coral (#e8833a, #b35a20)
      - z10: vibrant magenta-rose (#c94080, #7a2050)
    - _Requirements: 8.3_

  - [ ] 4.2 Update garden preview grid layout for 10 zones
    - Update `.garden-preview` to `grid-template-columns: repeat(5, 1fr)` (already set, but verify it accommodates 10 cells in a 5×2 layout)
    - _Requirements: 8.2_

  - [ ] 4.3 Ensure garden sidebar scrollability for 10 zones
    - Verify `.garden` has `overflow-y: auto` (already present)
    - Add `max-height` constraint if needed so sidebar doesn't overflow viewport
    - _Requirements: 8.1_

  - [ ] 4.4 Update responsive layout for 10 zones on narrow viewports
    - In `@media (max-width: 780px)`, add `max-height: 200px` and `overflow-y: auto` to the garden sidebar
    - _Requirements: 8.5_

  - [ ]* 4.5 Write property test for zone uniqueness (Property 11)
    - **Property 11: Zone definition uniqueness** — all names, icons, and cls values pairwise distinct
    - **Validates: Requirements 5.3**

- [ ] 5. Update lore text and victory condition
  - [ ] 5.1 Update start modal lore text
    - Replace "five sleeping zones" with "ten sleeping zones" in the start modal `<div class="lore">` paragraph
    - _Requirements: 9.1, 9.2_

  - [ ] 5.2 Update victory modal text
    - Replace "All five zones" with "All ten zones" in the victory modal `<p>` element
    - _Requirements: 9.3, 6.2_

  - [ ]* 5.3 Write property tests for game state transitions (Properties 2, 12, 13, 14, 15)
    - **Property 2: Level advancement on non-final level** — completing level i advances to i+1
    - **Property 12: Level completion sets zone restored** — restored[LEVELS[i].zone] = true
    - **Property 13: Victory condition iff all 10 zones restored** — victory only when all 10 true
    - **Property 14: Restart resets all state to initial** — 10 false values, level 0
    - **Property 15: Obstacle intro displayed for levels with obstacles** — modal shown for non-null configs
    - **Validates: Requirements 1.4, 5.4, 5.6, 6.4, 6.5, 4.6, 7.2**

- [ ] 6. Integration and wiring verification
  - [ ] 6.1 Verify end-to-end 10-level flow
    - Confirm `completeLevel()` victory check `this.level + 1 >= LEVELS.length` correctly triggers at level 10
    - Confirm `advanceToLevel()` and `startLevel()` work for indices 0-9
    - Confirm obstacle intro modal shows for levels with non-null OBSTACLE_CONFIGS
    - Confirm fallback to last OBSTACLE_INTROS entry when index has no dedicated intro
    - _Requirements: 1.2, 1.4, 4.6, 4.7, 7.4_

  - [ ] 6.2 Verify victory modal renders all 10 zones in preview
    - Confirm `renderPreview()` iterates all 10 ZONES entries
    - Confirm all 10 preview cells show zone icon with restored visual state (non-grayscale, highlighted border)
    - _Requirements: 6.3_

  - [ ]* 6.3 Write unit tests for edge cases
    - Test level 1 starts with 25 moves
    - Test existing levels 1-5 configs unchanged (snapshot)
    - Test ZONES[0-4] match original values
    - Test restored array initializes to 10 false values
    - Test OBSTACLE_INTROS fallback returns last entry when index missing
    - Test victory modal text contains "ten zones"
    - Test start modal lore contains "ten sleeping zones"
    - _Requirements: 1.3, 3.1, 5.2, 5.7, 7.4, 6.2, 9.1_

- [ ] 7. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- All changes are within the single `index.html` file
- The game engine is already generic (loops over arrays by index), so most logic changes are minimal
- The `renderPreview()` `bgs` object must be extended for z6-z10 as it currently only maps z1-z5

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "4.1"] },
    { "id": 2, "tasks": ["4.2", "4.3", "4.4", "5.1", "5.2"] },
    { "id": 3, "tasks": ["2.4", "2.5", "4.5"] },
    { "id": 4, "tasks": ["6.1", "6.2"] },
    { "id": 5, "tasks": ["5.3", "6.3"] }
  ]
}
```
