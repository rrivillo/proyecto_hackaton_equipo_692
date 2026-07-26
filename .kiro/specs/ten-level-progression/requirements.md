# Requirements Document

## Introduction

The Garden Restorer game currently features 5 levels with progressive difficulty and 5 corresponding garden zones. This feature expands the game to exactly 10 levels with 10 garden zones, providing a longer and more satisfying progression curve. Each level increases matching difficulty through higher collection targets, fewer available moves, more obstacles, and stronger obstacle variants.

## Glossary

- **Game**: The Garden Restorer match-3 browser game implemented as a single-file HTML application
- **Level**: A discrete game stage with specific collection targets, move limits, and obstacle configurations that the player must complete
- **Zone**: A garden area that transitions from "blighted" to "restored" state upon completion of its associated level
- **Collection_Target**: A specific item type and quantity the player must collect by matching during a level
- **Move**: A single swap action performed by the player; each level has a finite number of moves available
- **Obstacle**: A board element that blocks normal gameplay; includes vines and stones
- **Vine**: An obstacle that blocks cell movement and is cleared by making matches adjacent to it
- **Stone**: An HP-based obstacle that requires multiple adjacent matches to destroy, with HP indicating hits needed
- **Board**: The 8×8 grid where items are placed and matched
- **Item**: One of the five matchable game elements: 🍃, 🌸, 🍄, 🌰, 💎
- **LEVELS_Array**: The JavaScript constant array containing configuration objects for all game levels
- **ZONES_Array**: The JavaScript constant array containing metadata for all garden zones
- **OBSTACLE_CONFIGS_Array**: The JavaScript constant array containing obstacle placement data per level
- **Victory_Condition**: The state achieved when all 10 zones are restored

## Requirements

### Requirement 1: Expand Level Count to Ten

**User Story:** As a player, I want 10 levels in the game, so that I have a longer and more engaging progression experience.

#### Acceptance Criteria

1. THE Game SHALL contain exactly 10 level configurations in the LEVELS array, each configuration specifying a targets object with 2 to 5 collectible item types and their required quantities, a moves count between 18 and 25, and a zone index from 0 to 9.
2. WHEN the player completes level 10 (index 9), THE Game SHALL trigger the victory sequence by calling the showVictory method.
3. THE Game SHALL preserve the existing configuration for levels 1 through 5 (indices 0–4) without modification to their targets, moves, or zone values.
4. WHEN the player completes a level below level 10, THE Game SHALL advance to the next sequential level by incrementing the level index by 1 and calling beginCurrentLevel.
5. THE Game SHALL include exactly 10 zone configurations in the ZONES array, each specifying a name, description, icon, and CSS class, and exactly 10 obstacle configurations in the OBSTACLE_CONFIGS array (where the first entry may be null for levels without obstacles).
6. IF levels 6 through 10 define obstacle configurations, THEN THE Game SHALL specify vines count between 0 and 10, stones count between 0 and 8, and stoneHP between 0 and 3 for each configuration.

### Requirement 2: Progressive Collection Targets

**User Story:** As a player, I want each level to require progressively harder collection goals, so that the difficulty feels challenging but fair.

#### Acceptance Criteria

1. WHEN a level is loaded, THE Game SHALL display each collection target defined in the LEVELS array for that level, showing the item icon and the required quantity alongside the current collected count (starting at 0)
2. THE Game SHALL define the LEVELS array such that the number of distinct item types required increases across levels: 2 types for levels 1–3, 3 types for levels 4–6, and 4–5 types for levels 7–10
3. THE Game SHALL define the LEVELS array such that the per-type quantity required increases monotonically across levels, starting at no fewer than 10 items per type at level 1 and reaching no fewer than 20 items per type by level 10
4. FOR levels 6 through 10, THE LEVELS array SHALL define collection targets whose total quantity (sum of all per-type quantities) exceeds the total quantity of every level in the range 1 through 5 by at least 20%
5. WHEN the player collects the required quantity for all target types in the current level, THE Game SHALL mark the level as complete and prevent further moves from counting toward collection

### Requirement 3: Progressive Move Reduction

**User Story:** As a player, I want later levels to have fewer moves, so that each move feels more strategic and valuable.

#### Acceptance Criteria

1. WHEN a level starts, THE Game SHALL assign the move count for that level as defined in the LEVELS_Array entry corresponding to the current level number.
2. THE LEVELS_Array SHALL define move counts that decrease monotonically from level 1 (25 moves) to level 10, with each subsequent level having equal or fewer moves than the previous level.
3. THE LEVELS_Array SHALL assign level 10 no fewer than 18 moves and no more than 22 moves.
4. WHEN a level starts, THE Game SHALL display the assigned move count to the player in the moves counter before the first move is made.
5. WHEN the player makes a valid move, THE Game SHALL decrement the displayed move count by exactly 1.

### Requirement 4: Progressive Obstacle Escalation

**User Story:** As a player, I want obstacles to increase in number and strength across levels, so that the board becomes more challenging as I progress.

#### Acceptance Criteria

1. THE OBSTACLE_CONFIGS_Array SHALL contain exactly 10 entries at indices 0 through 9, corresponding to levels 1 through 10
2. THE OBSTACLE_CONFIGS_Array SHALL define level 1 (index 0) with 0 vines, 0 stones, and 0 stoneHP, representing no obstacles
3. THE OBSTACLE_CONFIGS_Array SHALL define vine counts in a non-decreasing progression across levels 2 through 10, starting at no fewer than 3 vines at level 2 and reaching a value between 7 and 10 vines (inclusive) for each of levels 8, 9, and 10
4. THE OBSTACLE_CONFIGS_Array SHALL define stone counts in a non-decreasing progression across levels where stones appear, starting at no fewer than 2 stones at the first level with stones and reaching a value between 6 and 8 stones (inclusive) for each of levels 8, 9, and 10
5. THE OBSTACLE_CONFIGS_Array SHALL define stoneHP as 1 for levels 2 through 4, as 2 for levels 5 through 8, and as 3 for levels 9 and 10
6. WHEN a level at index greater than 0 that has a non-null OBSTACLE_CONFIGS entry is started via startLevel or advanceToLevel, THE Game SHALL display the obstacle introduction modal showing the title, lore text, and warning text from the corresponding OBSTACLE_INTROS entry, along with a preview of obstacle types and their counts for that level
7. IF an OBSTACLE_INTROS entry does not exist for the current level index, THEN THE Game SHALL display the last available entry from the OBSTACLE_INTROS array

### Requirement 5: Expand Garden Zones to Ten

**User Story:** As a player, I want 10 unique garden zones to restore, so that each level completion feels rewarding with visible garden progress.

#### Acceptance Criteria

1. THE ZONES_Array SHALL contain exactly 10 zone definitions, each with four properties: name (string, max 30 characters), desc (string, max 50 characters), icon (single emoji string), and cls (unique CSS class string)
2. THE ZONES_Array SHALL preserve the existing 5 zones (Ancient Tree, Mushroom Circle, Flower Bed, Seedling Grove, Crystal Spring) in their original positions (indices 0–4)
3. THE ZONES_Array SHALL define 5 new zones at indices 5–9, each with a name, description, icon, and CSS class that do not duplicate any values from the existing 5 zones
4. WHEN the player completes a level, THE Game SHALL set the restored state for the zone index specified by that level's zone property to true and re-render the zones panel
5. THE Game SHALL display all 10 zones in the garden sidebar panel in index order (0–9), each showing its icon, name, description, and current status (restored or blighted), with the panel scrollable if content exceeds the visible area
6. WHEN all 10 zones have restored state set to true, THE Game SHALL trigger the victory condition and display the victory modal
7. THE Game SHALL initialize and reset the restored state tracking array to exactly 10 elements (all false) at game start and on restart

### Requirement 6: Victory Condition Update

**User Story:** As a player, I want the game to recognize my victory after restoring all 10 zones, so that I feel a sense of completion.

#### Acceptance Criteria

1. WHEN the player completes the 10th level and all 10 zone restored flags are set to true, THE Game SHALL display the victory modal within 1 second
2. THE Game SHALL display victory modal text indicating that all 10 zones have been restored, replacing any reference to 5 zones
3. WHEN the victory modal is displayed, THE Game SHALL render all 10 zones in the victory preview grid, each showing its zone icon and a visual indicator that it is restored (non-grayscale, highlighted border)
4. WHEN the player clicks "Begin Anew" after victory, THE Game SHALL hide the victory modal, reset all 10 zone restored flags to false, apply the blighted visual state (grayscale filter and dimmed appearance) to each zone, and restart the game at level 0
5. IF fewer than 10 zones are restored when a level is completed, THEN THE Game SHALL NOT display the victory modal and SHALL advance the player to the next level

### Requirement 7: Obstacle Introductions for New Levels

**User Story:** As a player, I want narrative introductions when new obstacle combinations appear, so that I understand the increasing danger thematically.

#### Acceptance Criteria

1. THE Game SHALL define one obstacle introduction entry in the OBSTACLE_INTROS array for each level index that has a non-null OBSTACLE_CONFIGS entry, where each entry contains a title string (maximum 60 characters), a lore string (maximum 300 characters), and a warning string (maximum 200 characters)
2. WHEN a level with a non-null OBSTACLE_CONFIGS entry is started, THE Game SHALL display the obstacle introduction modal showing the entry's title, lore text, and warning text, and SHALL prevent board interaction until the player dismisses the modal
3. WHEN the player activates the continue button on the obstacle introduction modal, THE Game SHALL hide the modal and begin gameplay for that level within 500ms
4. IF the current level index has no matching entry in OBSTACLE_INTROS, THEN THE Game SHALL fall back to the last available entry in the OBSTACLE_INTROS array
5. THE Game SHALL order OBSTACLE_INTROS entries such that lore text references progressively greater threat intensity across ascending level indices, with later entries referencing multiple obstacle types combined

### Requirement 8: UI Adaptation for Ten Zones

**User Story:** As a player, I want the garden sidebar and preview grids to properly display 10 zones, so that the interface remains clean and usable.

#### Acceptance Criteria

1. THE Game SHALL render the garden sidebar with all 10 zones in a vertically scrollable container, where the container height is constrained to the available space between the header and viewport bottom, and overflow-y is set to auto so that zones beyond the visible area are accessible via scrolling.
2. WHEN the game initializes or a level-complete modal is shown, THE Game SHALL render the garden preview grid (`.garden-preview`) using a 5-column by 2-row layout (`grid-template-columns: repeat(5, 1fr)`) to accommodate all 10 zone preview cells.
3. THE Game SHALL define CSS classes `z6` through `z10`, each with a distinct `linear-gradient` background on the `.zone-icon` element, where each gradient uses a unique color pair not duplicating the hues of classes `z1` through `z5`.
4. THE Game SHALL initialize the restored state tracking array with exactly 10 entries (all set to `false`), and the `ZONES` constant array SHALL contain exactly 10 zone definition objects each with `name`, `desc`, `icon`, and `cls` properties.
5. WHEN the viewport width is 780px or less, THE Game SHALL reflow the garden sidebar below the board in a single-column layout while preserving scroll access to all 10 zones, with a maximum sidebar height of 200px before scrolling activates.

### Requirement 9: Start Modal Lore Update

**User Story:** As a player, I want the introduction narrative to reflect the expanded 10-zone garden, so that the game world feels cohesive.

#### Acceptance Criteria

1. WHEN the game starts, THE Game SHALL display the start modal with introduction lore that references "ten sleeping zones" in the narrative paragraph
2. THE Game SHALL update the start modal lore text to replace the phrase "five sleeping zones" with "ten sleeping zones"
3. THE Game SHALL update the victory modal text to replace the phrase "All five zones" with "All ten zones"
