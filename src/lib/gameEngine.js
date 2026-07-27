import { ITEMS, SIZE, LEVELS, ZONES, OBSTACLE_CONFIGS, OBSTACLE_INTROS } from './constants';
import { computeMatchXP, getComboTier, xpForNextLevel } from './gameUtils';
import { playSound } from './sfx';

export class GameEngine {
  constructor(boardEl, boardWrapEl, dispatch) {
    this.boardEl = boardEl;
    this.boardWrap = boardWrapEl;
    this.dispatch = dispatch;

    this.level = 0;
    this.restored = Array(10).fill(false);
    this.grid = [];
    this.obstacles = [];
    this.selected = null;
    this.dragging = null;
    this.busy = false;
    this.moves = 0;
    this.collected = {};
    this.hintMoves = 0;
    this.hintTimer = null;

    this.playerLevel = 1;
    this.totalXP = 0;
    this.levelStartXP = 0;
    this.levelStartPlayerLevel = 1;
    this.userId = null;

    this.initObstaclesGrid();
  }

  // Load saved progress from the database
  loadProgress(playerData) {
    if (!playerData) return;
    this.userId = playerData.userId;
    this.playerLevel = playerData.playerLevel || 1;
    this.totalXP = playerData.totalXP || 0;
    this.level = playerData.currentLevel || 0;
    this.restored = playerData.restoredZones || Array(10).fill(false);
    this.dispatch({ type: 'UPDATE_ZONES', restored: [...this.restored] });
    this.syncUI();
  }

  initObstaclesGrid() {
    this.obstacles = [];
    for (let r = 0; r < SIZE; r++) {
      const row = [];
      for (let c = 0; c < SIZE; c++) row.push(null);
      this.obstacles.push(row);
    }
  }

  startLevel(idx) {
    this.level = idx;
    if (idx > 0 && OBSTACLE_CONFIGS[idx]) {
      const cfg = OBSTACLE_CONFIGS[idx];
      const intro = OBSTACLE_INTROS[idx] || OBSTACLE_INTROS[OBSTACLE_INTROS.length - 1];
      this.dispatch({ type: 'SHOW_MODAL', modal: 'obstacle', data: { cfg, intro } });
    } else {
      this.beginCurrentLevel();
    }
  }

  advanceToLevel(idx) {
    this.level = idx;
    if (OBSTACLE_CONFIGS[idx]) {
      const cfg = OBSTACLE_CONFIGS[idx];
      const intro = OBSTACLE_INTROS[idx] || OBSTACLE_INTROS[OBSTACLE_INTROS.length - 1];
      this.dispatch({ type: 'SHOW_MODAL', modal: 'obstacle', data: { cfg, intro } });
    } else {
      this.beginCurrentLevel();
    }
  }

  beginCurrentLevel() {
    const cfg = LEVELS[this.level];
    this.levelStartXP = this.totalXP;
    this.levelStartPlayerLevel = this.playerLevel;
    this.moves = cfg.moves;
    this.collected = {};
    for (const k of Object.keys(cfg.targets)) this.collected[k] = 0;
    this.selected = null;
    this.busy = false;
    this.hintMoves = 0;

    this.initObstaclesGrid();
    this.generateBoard();
    this.generateObstacles();
    this.renderBoard();
    this.syncUI();
    this.startHintTimer();
  }

  retry() {
    this.totalXP = this.levelStartXP;
    this.playerLevel = this.levelStartPlayerLevel;
    this.startLevel(this.level);
  }

  restart() {
    this.restored = Array(10).fill(false);
    this.totalXP = 0;
    this.playerLevel = 1;
    this.dispatch({ type: 'UPDATE_ZONES', restored: [...this.restored] });
    this.startLevel(0);
  }

  syncUI() {
    const cfg = LEVELS[this.level];
    this.dispatch({
      type: 'SYNC',
      level: this.level,
      moves: this.moves,
      collected: { ...this.collected },
      targets: cfg.targets,
      totalXP: this.totalXP,
      playerLevel: this.playerLevel,
      restored: [...this.restored],
    });
  }

  startHintTimer() {
    if (this.hintTimer) clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => this.triggerHint(), 8000);
  }

  generateBoard() {
    let attempts = 0;
    do {
      this.grid = [];
      for (let r = 0; r < SIZE; r++) {
        const row = [];
        for (let c = 0; c < SIZE; c++) {
          let choices = [...ITEMS];
          if (c >= 2 && row[c-1] === row[c-2]) choices = choices.filter(x => x !== row[c-1]);
          if (r >= 2 && this.grid[r-1][c] === this.grid[r-2][c]) choices = choices.filter(x => x !== this.grid[r-1][c]);
          row.push(choices[Math.floor(Math.random() * choices.length)]);
        }
        this.grid.push(row);
      }
      attempts++;
    } while (this.findAllMatches().length > 0 && attempts < 20);
  }

  generateObstacles() {
    const cfg = OBSTACLE_CONFIGS[this.level];
    if (!cfg) return;
    const candidates = [];
    for (let r = 1; r < SIZE - 1; r++)
      for (let c = 1; c < SIZE - 1; c++) candidates.push({ r, c });
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    let placed = 0;
    const vineCount = cfg.vines || 0;
    for (const pos of candidates) {
      if (placed >= vineCount) break;
      if (this.hasObstacleNearby(pos.r, pos.c, 1)) continue;
      this.obstacles[pos.r][pos.c] = { type: 'vine' };
      placed++;
    }
    const stoneCount = cfg.stones || 0;
    let stonesPlaced = 0;
    for (const pos of candidates) {
      if (stonesPlaced >= stoneCount) break;
      if (this.obstacles[pos.r][pos.c] !== null) continue;
      if (this.hasObstacleNearby(pos.r, pos.c, 1)) continue;
      this.obstacles[pos.r][pos.c] = { type: 'stone', hp: cfg.stoneHP || 1 };
      stonesPlaced++;
    }
  }

  hasObstacleNearby(r, c, dist) {
    for (let dr = -dist; dr <= dist; dr++) {
      for (let dc = -dist; dc <= dist; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
        if (this.obstacles[nr][nc] !== null) return true;
      }
    }
    return false;
  }

  renderBoard() {
    this.boardEl.innerHTML = '';
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.r = r;
        cell.dataset.c = c;
        const obs = this.obstacles[r][c];
        if (obs) {
          cell.classList.add('obstacle');
          if (obs.type === 'vine') {
            cell.classList.add('vine');
            const item = document.createElement('span');
            item.className = 'item';
            item.textContent = '🌿';
            cell.appendChild(item);
          } else if (obs.type === 'stone') {
            cell.classList.add('stone');
            if (obs.hp === 1) cell.classList.add('cracked');
            const item = document.createElement('span');
            item.className = 'item';
            item.textContent = '🪨';
            cell.appendChild(item);
            const hp = document.createElement('span');
            hp.className = 'stone-hp';
            hp.textContent = '♥'.repeat(obs.hp);
            cell.appendChild(hp);
          }
        } else {
          const item = document.createElement('span');
          item.className = 'item';
          item.textContent = this.grid[r][c];
          cell.appendChild(item);
        }
        cell.addEventListener('click', () => this.onCellClick(r, c));
        cell.addEventListener('mousedown', (e) => this.onDragStart(e, r, c));
        cell.addEventListener('touchstart', (e) => this.onDragStart(e, r, c), { passive: false });
        this.boardEl.appendChild(cell);
      }
    }
  }

  getCell(r, c) { return this.boardEl.children[r * SIZE + c]; }

  onDragStart(e, r, c) {
    if (this.busy) return;
    if (this.obstacles[r][c] !== null) return;
    e.preventDefault();
    this.dragging = { r, c };
    this.dragStartX = e.clientX || e.touches[0].clientX;
    this.dragStartY = e.clientY || e.touches[0].clientY;
    const onMove = (ev) => { ev.preventDefault(); };
    const onEnd = (ev) => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      if (!this.dragging) return;
      let endX, endY;
      if (ev.changedTouches) { endX = ev.changedTouches[0].clientX; endY = ev.changedTouches[0].clientY; }
      else { endX = ev.clientX; endY = ev.clientY; }
      const dx = endX - this.dragStartX, dy = endY - this.dragStartY;
      const absDx = Math.abs(dx), absDy = Math.abs(dy);
      if (Math.max(absDx, absDy) < 10) { this.dragging = null; return; }
      let targetR = this.dragging.r, targetC = this.dragging.c;
      if (absDx > absDy) targetC += dx > 0 ? 1 : -1;
      else targetR += dy > 0 ? 1 : -1;
      if (targetR < 0 || targetR >= SIZE || targetC < 0 || targetC >= SIZE) { this.dragging = null; return; }
      if (this.obstacles[targetR][targetC] !== null) { this.dragging = null; return; }
      const fromR = this.dragging.r, fromC = this.dragging.c;
      this.dragging = null;
      if (this.selected) { this.getCell(this.selected.r, this.selected.c).classList.remove('selected'); this.selected = null; }
      this.trySwap(fromR, fromC, targetR, targetC);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
  }

  onCellClick(r, c) {
    if (this.busy) return;
    if (this.obstacles[r][c] !== null) return;
    if (!this.selected) { this.selected = { r, c }; this.getCell(r, c).classList.add('selected'); return; }
    const s = this.selected;
    if (s.r === r && s.c === c) { this.getCell(r, c).classList.remove('selected'); this.selected = null; return; }
    const adjacent = (Math.abs(s.r - r) + Math.abs(s.c - c)) === 1;
    if (!adjacent) { this.getCell(s.r, s.c).classList.remove('selected'); this.selected = { r, c }; this.getCell(r, c).classList.add('selected'); return; }
    this.getCell(s.r, s.c).classList.remove('selected');
    this.selected = null;
    this.trySwap(s.r, s.c, r, c);
  }

  async trySwap(r1, c1, r2, c2) {
    this.busy = true;
    this.hintMoves = 0;
    this.hintTimer && clearTimeout(this.hintTimer);
    this.startHintTimer();
    [this.grid[r1][c1], this.grid[r2][c2]] = [this.grid[r2][c2], this.grid[r1][c1]];
    this.moves--;
    this.refreshCells([[r1,c1],[r2,c2]]);
    playSound('swap');
    this.syncUI();
    await this.wait(220);
    const matches = this.findAllMatches();
    if (matches.length === 0) {
      if (this.moves <= 0) setTimeout(() => this.loseLevel(), 400);
      this.busy = false;
      return;
    }
    await this.resolveCascades();
    this.syncUI();
    this.checkEndConditions();
    this.busy = false;
  }

  refreshCells(pairs) {
    for (const [r,c] of pairs) {
      const cell = this.getCell(r,c);
      const item = cell.querySelector('.item');
      if (item) item.textContent = this.grid[r][c];
    }
  }

  findAllMatchGroups() {
    const groups = [];
    for (let r = 0; r < SIZE; r++) {
      let start = 0;
      for (let c = 1; c <= SIZE; c++) {
        const cont = c < SIZE && this.obstacles[r][c] === null && this.obstacles[r][c-1] === null && this.grid[r][c] === this.grid[r][c-1];
        if (cont) continue;
        const len = c - start;
        if (len >= 3 && this.obstacles[r][start] === null) {
          const cells = [];
          for (let k = start; k < c; k++) cells.push({ r, c: k });
          groups.push({ cells, size: len });
        }
        start = c;
      }
    }
    for (let c = 0; c < SIZE; c++) {
      let start = 0;
      for (let r = 1; r <= SIZE; r++) {
        const cont = r < SIZE && this.obstacles[r][c] === null && this.obstacles[r-1][c] === null && this.grid[r][c] === this.grid[r-1][c];
        if (cont) continue;
        const len = r - start;
        if (len >= 3 && this.obstacles[start][c] === null) {
          const cells = [];
          for (let k = start; k < r; k++) cells.push({ r: k, c });
          groups.push({ cells, size: len });
        }
        start = r;
      }
    }
    return groups;
  }

  findAllMatches() {
    const matched = new Set();
    for (const g of this.findAllMatchGroups()) for (const cell of g.cells) matched.add(cell.r + ',' + cell.c);
    return [...matched].map(s => { const [r,c] = s.split(',').map(Number); return { r, c }; });
  }

  async resolveCascades() {
    let chain = 0;
    while (true) {
      const groups = this.findAllMatchGroups();
      if (groups.length === 0) break;
      chain++;
      let stepXP = 0;
      for (const g of groups) stepXP += computeMatchXP(g.size, chain);
      let hadFourMatch = false;
      if (chain >= 2) {
        this.triggerComboFeedback(chain);
        playSound(`combo:${chain}`);
      } else {
        playSound('match');
      }
      const allMatchedCells = [];
      for (const g of groups) {
        for (const m of g.cells) {
          const item = this.grid[m.r][m.c];
          if (this.collected[item] !== undefined) this.collected[item]++;
          this.getCell(m.r, m.c).classList.add('matched');
          allMatchedCells.push(m);
        }
        if (g.size === 4) {
          this.showFourMatchBonus(g.cells[0].r, g.cells[0].c, this.grid[g.cells[0].r][g.cells[0].c]);
          hadFourMatch = true;
        }
      }
      if (hadFourMatch) playSound('bestMatch');
      this.syncUI();
      this.showXPGain(stepXP, chain);
      await this.wait(380);
      this.damageAdjacentObstacles(allMatchedCells);
      for (const m of allMatchedCells) {
        this.grid[m.r][m.c] = null;
        const cell = this.getCell(m.r, m.c);
        cell.classList.remove('matched');
        cell.querySelector('.item').textContent = '';
      }
      await this.awardXP(stepXP);
      await this.wait(600);
      this.clearDestroyedObstacles();
      this.applyGravity();
      this.refillTop();
      this.renderBoard();
      for (let c2 = 0; c2 < SIZE; c2++)
        for (let r2 = 0; r2 < SIZE; r2++) this.getCell(r2, c2).classList.add('falling');
      await this.wait(320);
      for (let r2 = 0; r2 < SIZE; r2++)
        for (let c2 = 0; c2 < SIZE; c2++) this.getCell(r2, c2).classList.remove('falling');
    }
  }

  damageAdjacentObstacles(matchedCells) {
    const damaged = new Set();
    let vineCleared = false;
    let stoneHit = false;
    let stoneBroke = false;
    for (const m of matchedCells) {
      const neighbors = [[m.r-1,m.c],[m.r+1,m.c],[m.r,m.c-1],[m.r,m.c+1]];
      for (const [nr, nc] of neighbors) {
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
        const obs = this.obstacles[nr][nc];
        if (!obs) continue;
        const key = nr + ',' + nc;
        if (damaged.has(key)) continue;
        damaged.add(key);
        if (obs.type === 'vine') {
          this.obstacles[nr][nc] = { type: 'vine', clearing: true };
          this.getCell(nr, nc).classList.add('cleared');
          vineCleared = true;
        } else if (obs.type === 'stone') {
          obs.hp--;
          const cell = this.getCell(nr, nc);
          cell.classList.add('damaged');
          setTimeout(() => cell.classList.remove('damaged'), 400);
          if (obs.hp <= 0) { this.obstacles[nr][nc] = { type: 'stone', clearing: true }; cell.classList.add('cleared'); stoneBroke = true; }
          else { cell.classList.add('cracked'); const hpEl = cell.querySelector('.stone-hp'); if (hpEl) hpEl.textContent = '♥'.repeat(obs.hp); stoneHit = true; }
        }
      }
    }
    // Prioritize the most impactful sound so we don't stack too many at once
    if (stoneBroke) playSound('stoneBreak');
    else if (vineCleared) playSound('vineBreak');
    else if (stoneHit) playSound('stoneHit');
  }

  clearDestroyedObstacles() {
    for (let r = 0; r < SIZE; r++)
      for (let c = 0; c < SIZE; c++) {
        const obs = this.obstacles[r][c];
        if (obs && obs.clearing) { this.obstacles[r][c] = null; this.grid[r][c] = null; }
      }
  }

  triggerComboFeedback(chain) {
    const tier = getComboTier(chain);
    const popup = document.createElement('div');
    popup.className = `combo-popup ${tier.cls}`;
    popup.innerHTML = `${tier.label}<span class="combo-mult">×${chain}</span>`;
    this.boardWrap.appendChild(popup);
    const ringsWrap = document.createElement('div');
    ringsWrap.className = 'combo-rings';
    ringsWrap.style.color = getComputedStyle(popup).color || '#a8e063';
    for (let i = 0; i < Math.min(chain, 4); i++) {
      const ring = document.createElement('div');
      ring.className = 'combo-ring';
      ring.style.animationDelay = (i * 0.12) + 's';
      ringsWrap.appendChild(ring);
    }
    this.boardWrap.appendChild(ringsWrap);
    this.boardWrap.classList.remove('shake-1','shake-2','shake-3','glow-1','glow-2','glow-3');
    void this.boardWrap.offsetWidth;
    this.boardWrap.classList.add(tier.shake, tier.glow);
    setTimeout(() => { popup.remove(); ringsWrap.remove(); }, 1200);
    setTimeout(() => this.boardWrap.classList.remove('shake-1','shake-2','shake-3','glow-1','glow-2','glow-3'), 700);
  }

  showFourMatchBonus(r, c, item) {
    const cell = this.getCell(r, c);
    cell.classList.add('four-match');
    setTimeout(() => cell.classList.remove('four-match'), 800);
    const popup = document.createElement('div');
    popup.className = 'combo-popup four-match';
    popup.innerHTML = `BEST MATCH!<span class="combo-mult" style="font-size:0.5em;margin-top:-6px">+${item}</span>`;
    this.boardWrap.appendChild(popup);
    setTimeout(() => popup.remove(), 1400);
  }

  showXPGain(amount, chain) {
    const popup = document.createElement('div');
    popup.className = 'xp-popup';
    popup.textContent = `+${amount} XP`;
    if (chain >= 3) popup.style.color = '#ff8ab3';
    if (chain >= 4) popup.style.fontSize = '18px';
    popup.style.left = '50%';
    popup.style.top = '18%';
    this.boardWrap.appendChild(popup);
    setTimeout(() => popup.remove(), 1000);
  }

  async awardXP(amount) {
    if (amount <= 0) return;
    this.totalXP += amount;
    let leveled = false;
    while (this.playerLevel < 11 && this.totalXP >= xpForNextLevel(this.playerLevel)) {
      this.playerLevel++;
      leveled = true;
    }
    this.syncUI();
    if (leveled) {
      playSound('levelUp');
      this.dispatch({ type: 'LEVEL_UP', playerLevel: this.playerLevel });
      await this.wait(900);
    }
  }

  applyGravity() {
    for (let c = 0; c < SIZE; c++) {
      const obstacleRows = [];
      for (let r = 0; r < SIZE; r++) if (this.obstacles[r][c] !== null) obstacleRows.push(r);
      const segments = [];
      let segStart = 0;
      for (const orow of obstacleRows) {
        if (orow > segStart) segments.push([segStart, orow - 1]);
        segStart = orow + 1;
      }
      if (segStart < SIZE) segments.push([segStart, SIZE - 1]);
      for (const [top, bottom] of segments) {
        let write = bottom;
        for (let r = bottom; r >= top; r--) {
          if (this.grid[r][c] !== null) { this.grid[write][c] = this.grid[r][c]; if (write !== r) this.grid[r][c] = null; write--; }
        }
        for (let r = write; r >= top; r--) this.grid[r][c] = null;
      }
    }
  }

  refillTop() {
    for (let c = 0; c < SIZE; c++)
      for (let r = 0; r < SIZE; r++) {
        if (this.obstacles[r][c] !== null) continue;
        if (this.grid[r][c] === null) this.grid[r][c] = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      }
  }

  checkEndConditions() {
    const cfg = LEVELS[this.level];
    const won = Object.keys(cfg.targets).every(k => (this.collected[k] || 0) >= cfg.targets[k]);
    if (won) { setTimeout(() => this.completeLevel(), 400); return; }
    if (this.moves <= 0) setTimeout(() => this.loseLevel(), 400);
  }

  completeLevel() {
    const cfg = LEVELS[this.level];
    this.restored[cfg.zone] = true;
    this.dispatch({ type: 'UPDATE_ZONES', restored: [...this.restored] });
    if (this.level + 1 >= LEVELS.length) {
      playSound('victory');
      setTimeout(() => this.dispatch({ type: 'SHOW_MODAL', modal: 'victory', data: { restored: [...this.restored] } }), 900);
      return;
    }
    playSound('levelComplete');
    const zone = ZONES[cfg.zone];
    this.dispatch({ type: 'SHOW_MODAL', modal: 'levelComplete', data: { zone, restored: [...this.restored] } });
  }

  loseLevel() {
    playSound('lose');
    this.dispatch({ type: 'SHOW_MODAL', modal: 'lose', data: {} });
  }

  nextLevel() {
    if (this.level + 1 >= LEVELS.length) {
      this.dispatch({ type: 'SHOW_MODAL', modal: 'victory', data: { restored: [...this.restored] } });
    } else {
      this.advanceToLevel(this.level + 1);
    }
  }

  findHintMove() {
    const moves = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (this.obstacles[r][c] !== null) continue;
        const neighbors = [[r, c+1],[r, c-1],[r+1, c],[r-1, c]];
        for (const [nr, nc] of neighbors) {
          if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
          if (this.obstacles[nr][nc] !== null) continue;
          const cellKey = `${Math.min(r,nr)},${Math.min(c,nc)}->${Math.max(r,nr)},${Math.max(c,nc)}`;
          if (moves.some(m => m.key === cellKey)) continue;
          moves.push({ key: cellKey, r1: r, c1: c, r2: nr, c2: nc });
        }
      }
    }
    for (const m of moves) {
      [this.grid[m.r1][m.c1], this.grid[m.r2][m.c2]] = [this.grid[m.r2][m.c2], this.grid[m.r1][m.c1]];
      const matches = this.findAllMatches();
      [this.grid[m.r1][m.c1], this.grid[m.r2][m.c2]] = [this.grid[m.r2][m.c2], this.grid[m.r1][m.c1]];
      if (matches.length > 0) return m;
    }
    return null;
  }

  async triggerHint() {
    if (this.busy) { this.hintTimer = setTimeout(() => this.triggerHint(), 500); return; }
    const hint = this.findHintMove();
    if (hint) {
      this.hintMoves++;
      this.busy = true;
      const cell1 = this.getCell(hint.r1, hint.c1);
      const cell2 = this.getCell(hint.r2, hint.c2);
      cell1.style.background = 'rgba(168, 224, 99, 0.4)';
      cell2.style.background = 'rgba(168, 224, 99, 0.4)';
      playSound('hint');
      await this.wait(600);
      [this.grid[hint.r1][hint.c1], this.grid[hint.r2][hint.c2]] = [this.grid[hint.r2][hint.c2], this.grid[hint.r1][hint.c1]];
      this.moves--;
      this.refreshCells([[hint.r1,hint.c1],[hint.r2,hint.c2]]);
      cell1.style.background = '';
      cell2.style.background = '';
      this.syncUI();
      await this.wait(220);
      const matches = this.findAllMatches();
      if (matches.length === 0) {
        if (this.moves <= 0) setTimeout(() => this.loseLevel(), 400);
      } else {
        await this.resolveCascades();
        this.syncUI();
        this.checkEndConditions();
      }
      this.busy = false;
    }
    this.startHintTimer();
  }

  wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  destroy() {
    if (this.hintTimer) clearTimeout(this.hintTimer);
  }
}
