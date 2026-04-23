/**
 * Game Board Component - Battle screen
 */

class GameBoard {
    constructor(container, gameEngine) {
        this.container = container;
        this.gameEngine = gameEngine;
        this.draggingCard = null;
        this.dragOffset = { x: 0, y: 0 };
        this.selectedAttacker = null;
        this.selectedTarget = null;
        
        // Set up turn change callback before initial render
        this.gameEngine.onTurnChange = (turn) => {
            this.render();
        };
        
        this.render();
    }

    /**
     * Check if device is touch device
     */
    isTouchDevice() {
        return !!(window.ontouchstart !== undefined || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0);
    }

    /**
     * Render game board
     */
    render() {
        this.container.innerHTML = '';
        
        const screen = document.createElement('div');
        screen.className = 'game-board-screen';
        
        // Get current game state
        const currentPlayer = this.gameEngine.getCurrentPlayer();
        const player = this.gameEngine.player;
        const opponent = this.gameEngine.cpu;
        
        // Game info bar
        const infoBar = document.createElement('div');
        infoBar.className = 'game-info-bar';
        
        const turnIndicator = document.createElement('div');
        turnIndicator.className = 'turn-indicator';
        turnIndicator.innerHTML = `
            <div class="turn-text">ターン:</div>
            <div class="turn-player">${currentPlayer.name}</div>
            <div class="turn-phase" style="font-size:12px;color:#a0d911;margin-top:4px;">${this.gameEngine.gamePhase}</div>
        `;
        infoBar.appendChild(turnIndicator);
        
        screen.appendChild(infoBar);
        
        // Game field
        const gameField = document.createElement('div');
        gameField.className = 'game-field';
        
        // Opponent field
        const opponentFieldSection = document.createElement('div');
        opponentFieldSection.className = 'player-field';
        opponentFieldSection.innerHTML = `
            <div class="field-header">相手の場</div>
            <div class="field-info">
                <div class="info-item">
                    <div class="info-label">相手の体力</div>
                    <div class="info-value" style="color:${opponent.hp <= 3 ? '#ff4d4f' : '#52c41a'};">${opponent.hp}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">相手のマナ</div>
                    <div class="info-value">${opponent.mana}/${opponent.maxMana}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">相手の手札</div>
                    <div class="info-value">${opponent.getHand().length}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">相手の山札</div>
                    <div class="info-value">${opponent.getDeckRemaining()}</div>
                </div>
            </div>
            <div class="field-cards" id="opponentField"></div>
        `;
        gameField.appendChild(opponentFieldSection);
        
        // Player field
        const playerFieldSection = document.createElement('div');
        playerFieldSection.className = 'player-field';
        playerFieldSection.innerHTML = `
            <div class="field-header">自分の場</div>
            <div class="field-info">
                <div class="info-item">
                    <div class="info-label">自分の体力</div>
                    <div class="info-value" style="color:${currentPlayer.hp <= 3 ? '#ff4d4f' : '#52c41a'};">${currentPlayer.hp}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">自分のマナ</div>
                    <div class="info-value">${currentPlayer.mana}/${currentPlayer.maxMana}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">自分の山札</div>
                    <div class="info-value">${currentPlayer.getDeckRemaining()}</div>
                </div>
            </div>
            <div class="field-cards" id="playerField"></div>
        `;
        gameField.appendChild(playerFieldSection);
        
        screen.appendChild(gameField);
        
        const handCount = currentPlayer.getHand().length;

        // Hand section
        const handSection = document.createElement('div');
        handSection.className = 'hand-section';
        handSection.innerHTML = `
            <div class="hand-title">自分の手札 <span style=\"font-size:12px;color:#a0d911;\">(${handCount}枚)</span></div>
            <div class="hand-cards" id="handCards"></div>
        `;
        screen.appendChild(handSection);
        
        // Mana charge and controls
        const controlsRow = document.createElement('div');
        controlsRow.style.display = 'flex';
        controlsRow.style.gap = '20px';
        controlsRow.style.alignItems = 'flex-start';
        
        const manaChargeSection = document.createElement('div');
        manaChargeSection.className = 'mana-charge-section';
        manaChargeSection.innerHTML = `
            <div class="mana-charge-title">自分のマナチャージ</div>
            <div class="mana-charge-summary" id="manaChargeSummary"></div>
            <button class="secondary-button" style="width:100%;" id="endTurnBtn">ターン終了</button>
        `;
        controlsRow.appendChild(manaChargeSection);
        
        const infoBox = document.createElement('div');
        infoBox.style.flex = '1';
        infoBox.style.padding = '15px';
        infoBox.style.background = 'rgba(11, 83, 148, 0.6)';
        infoBox.style.borderRadius = '8px';
        infoBox.style.fontSize = '12px';
        infoBox.style.color = '#a0d911';
        infoBox.innerHTML = `
            <div style="margin-bottom:10px;"><strong>ゲーム操作:</strong></div>
            <div>- 手札からカードをクリックして操作メニューを開く</div>
            <div>- キャラクターをクリックして攻撃対象を選択</div>
            <div>- ターン終了で相手のターンへ移行</div>
            ${currentPlayer.isAI ? '<div style="color:#ff4d4f;margin-top:10px;">CPUのターン中...</div>' : ''}
            <div style="margin-top:16px;font-weight:bold;">ログ</div>
            <div class="game-log" id="gameLogBox"></div>
        `;
        controlsRow.appendChild(infoBox);
        
        screen.appendChild(controlsRow);
        this.container.appendChild(screen);
        
        // Render fields
        this.renderField(opponent, 'opponentField', false);
        this.renderField(player, 'playerField', true);
        this.renderHand(player);
        this.renderManaCharge(player);
        this.renderActionLog();
        
        // Render end turn button
        const endTurnBtn = screen.querySelector('#endTurnBtn');
        endTurnBtn.addEventListener('click', () => {
            this.gameEngine.endTurn();
            this.render();
        });
        
        if (currentPlayer.isAI) {
            endTurnBtn.disabled = true;
        }
        
        // Check for game over
        if (this.gameEngine.gameOver) {
            this.showBattleResult();
        }
    }

    /**
     * Render field
     */
    renderField(player, containerId, isCurrentPlayer) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const field = player.getField();
        
        field.forEach(card => {
            if (card.type === CardType.CHARACTER) {
                const cardEl = CardDisplay.createCardElement(card, { clickable: isCurrentPlayer });
                
                if (isCurrentPlayer && card.canAttack()) {
                    cardEl.style.cursor = 'crosshair';
                    cardEl.style.border = '3px solid #2db91d';
                }
                
                if (isCurrentPlayer) {
                    cardEl.addEventListener('mouseover', (e) => {
                        if (!this.isTouchDevice()) {
                            CardDisplay.showCardTooltip(e, card);
                        }
                    });
                    
                    cardEl.addEventListener('mouseleave', () => {
                        if (!this.isTouchDevice()) {
                            CardDisplay.hideCardTooltip();
                        }
                    });
                    
                    cardEl.addEventListener('click', () => {
                        if (card.canAttack()) {
                            this.selectAttacker(card, cardEl);
                        }
                    });
                }
                
                container.appendChild(cardEl);
            }
        });
    }

    /**
     * Render hand
     */
    renderHand(player) {
        const container = document.getElementById('handCards');
        if (!container) return;
        
        const hand = player.getHand();
        const isCurrentPlayer = player === this.gameEngine.player;
        
        if (!isCurrentPlayer) {
            // Don't show opponent's hand
            return;
        }
        
        if (hand.length === 0) {
            const placeholder = document.createElement('div');
            placeholder.style.color = '#a0d911';
            placeholder.style.fontSize = '14px';
            placeholder.style.width = '100%';
            placeholder.style.textAlign = 'center';
            placeholder.textContent = '手札はありません';
            container.appendChild(placeholder);
            return;
        }
        
        hand.forEach(card => {
            const cardEl = CardDisplay.createHandCardElement(card);
            
            // Click to show action menu
            cardEl.style.cursor = 'pointer';
            cardEl.addEventListener('click', () => {
                this.showCardActionMenu(card, cardEl);
            });
            
            // Hover tooltip
            cardEl.addEventListener('mouseover', (e) => {
                if (!this.isTouchDevice()) {
                    CardDisplay.showCardTooltip(e, card);
                }
            });
            
            cardEl.addEventListener('mouseleave', () => {
                if (!this.isTouchDevice()) {
                    CardDisplay.hideCardTooltip();
                }
            });
            
            container.appendChild(cardEl);
        });
    }

    /**
     * Render mana charge
     */
    renderManaCharge(player) {
        const container = document.getElementById('manaChargeSummary');
        if (!container) return;
        
        const count = player.manaCharge.length;
        if (count > 0) {
            container.textContent = `マナチャージ済み: ${count} 枚 (+${count})`;
        } else {
            container.textContent = 'まだマナチャージは実行されていません';
        }
    }

    /**
     * Render action log
     */
    renderActionLog() {
        const container = document.getElementById('gameLogBox');
        if (!container) return;
        container.innerHTML = '';

        const logEntries = this.gameEngine.actionLog.slice(-5).reverse();
        if (logEntries.length === 0) {
            container.textContent = 'まだアクションはありません。';
            return;
        }

        logEntries.forEach(entry => {
            const line = document.createElement('div');
            line.textContent = entry;
            line.style.marginBottom = '6px';
            container.appendChild(line);
        });
    }

    /**
     * Handle card drag start
     */
    handleCardDragStart(e, card, element) {
        this.draggingCard = card;
        if (element) {
            element.classList.add('dragging');
        }
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
    }

    /**
     * Play card
     */
    playCard(card) {
        if (!card) return;
        
        const currentPlayer = this.gameEngine.getCurrentPlayer();
        
        if (card.type === CardType.CHARACTER) {
            if (this.gameEngine.playCharacterCard(card.id)) {
                this.render();
            }
        } else if (card.type === CardType.MAGIC) {
            if (this.gameEngine.playMagicCard(card.id)) {
                this.render();
            }
        }
    }

    requiresTargetSelection(card) {
        return card.type === CardType.MAGIC && card.abilities.some(ability => {
            const scope = MAGIC_EFFECTS.scopes[ability.scope];
            return scope && scope.target === 'card' && scope.id !== 'OWN_ALL_CARDS' && scope.id !== 'OPPONENT_ALL_CARDS';
        });
    }

    promptMagicTarget(card) {
        const currentPlayer = this.gameEngine.getCurrentPlayer();
        const opponent = this.gameEngine.getOpponent();
        const ability = card.abilities.find(ability => {
            const scope = MAGIC_EFFECTS.scopes[ability.scope];
            return scope && scope.target === 'card';
        });
        if (!ability) {
            this.playCard(card);
            return;
        }

        const scope = MAGIC_EFFECTS.scopes[ability.scope];
        const targetPlayer = scope.e > 0 ? currentPlayer : opponent;
        const targetFieldId = targetPlayer === this.gameEngine.player ? 'playerField' : 'opponentField';
        const fieldContainer = document.getElementById(targetFieldId);

        if (!fieldContainer) {
            this.gameEngine.actionLog.push('ターゲットフィールドが見つかりませんでした');
            this.render();
            return;
        }

        const isAllCardScope = scope.id === 'OWN_ALL_CARDS' || scope.id === 'OPPONENT_ALL_CARDS';
        if (isAllCardScope) {
            if (this.gameEngine.playMagicCard(card.id)) {
                this.render();
            }
            return;
        }

        const targets = Array.from(fieldContainer.querySelectorAll('.game-card'));
        if (targets.length === 0) {
            this.gameEngine.actionLog.push('攻撃対象となるカードがありません');
            this.render();
            return;
        }

        const infoBox = document.createElement('div');
        infoBox.className = 'magic-target-instruction';
        infoBox.textContent = '対象のカードを選択してください。キャンセルする場合は右下のボタンを押してください。';
        infoBox.style.position = 'fixed';
        infoBox.style.bottom = '80px';
        infoBox.style.right = '20px';
        infoBox.style.padding = '10px 14px';
        infoBox.style.background = 'rgba(0, 0, 0, 0.85)';
        infoBox.style.color = '#fff';
        infoBox.style.border = '2px solid #52c41a';
        infoBox.style.borderRadius = '10px';
        infoBox.style.zIndex = '10001';
        infoBox.style.maxWidth = '280px';
        document.body.appendChild(infoBox);

        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'secondary-button';
        cancelBtn.textContent = 'キャンセル';
        cancelBtn.style.position = 'fixed';
        cancelBtn.style.bottom = '20px';
        cancelBtn.style.right = '20px';
        cancelBtn.style.zIndex = '10001';
        document.body.appendChild(cancelBtn);

        const selectTarget = (targetId) => {
            if (this.gameEngine.playMagicCard(card.id, targetId)) {
                this.render();
            }
            targets.forEach(el => el.classList.remove('target-highlight'));
            cancelBtn.remove();
            infoBox.remove();
        };

        targets.forEach(el => {
            el.classList.add('target-highlight');
            const clickHandler = (e) => {
                e.stopPropagation();
                selectTarget(el.id.replace('card-', ''));
            };
            el.addEventListener('click', clickHandler, { once: true });
        });

        cancelBtn.addEventListener('click', () => {
            targets.forEach(el => el.classList.remove('target-highlight'));
            cancelBtn.remove();
            infoBox.remove();
            this.render();
        });
    }

    /**
     * Perform mana charge
     */
    performManaCharge(card) {
        if (!card) return;
        
        if (!this.gameEngine.addToManaCharge(card.id)) {
            if (this.gameEngine.manaChargedThisTurn) {
                this.gameEngine.actionLog.push('このターンはすでにマナチャージを実行しました。');
            } else {
                this.gameEngine.actionLog.push('マナチャージに失敗しました。手札のカードを確認してください。');
            }
        }
        this.render();
    }

    /**
     * Select attacker
     */
    selectAttacker(card, element) {
        // Deselect previous
        document.querySelectorAll('.game-card[style*="border"]').forEach(el => {
            if (!el.classList.contains('card-exhausted')) {
                el.style.border = '2px solid #52c41a';
            }
        });
        
        this.selectedAttacker = card;
        element.style.border = '3px solid #ff4d4f';
        
        // Show valid targets
        this.highlightValidTargets();
    }

    /**
     * Highlight valid targets
     */
    highlightValidTargets() {
        if (!this.selectedAttacker) return;
        
        const opponent = this.gameEngine.getOpponent();
        const opponentCreatures = opponent.getFieldCreatures();
        const opponentField = document.getElementById('opponentField');
        
        if (!opponentField) return;
        
        // If no creatures, can attack player
        if (opponentCreatures.length === 0) {
            opponentField.style.border = '3px solid #2db91d';
            opponentField.addEventListener('click', () => {
                this.executeAttack(null);
            });
        } else {
            // Highlight creatures as targets
            opponentCreatures.forEach(creature => {
                const element = opponentField.querySelector(`#card-${creature.id}`);
                if (element) {
                    element.style.border = '3px solid #ff9c6e';
                    element.style.cursor = 'crosshair';
                    element.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.executeAttack(creature.id);
                    });
                }
            });
        }
    }

    /**
     * Execute attack
     */
    executeAttack(targetId) {
        if (!this.selectedAttacker) return;
        
        const currentPlayer = this.gameEngine.getCurrentPlayer();
        const opponent = this.gameEngine.getOpponent();
        
        this.gameEngine.attackWithCharacter(this.selectedAttacker.id, targetId);
        
        this.selectedAttacker = null;
        this.render();
    }

    /**
     * Show battle result
     */
    showBattleResult() {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'battle-result';
        
        const winner = this.gameEngine.winner === 'player' ? 'あなた' : 'CPU';
        const message = this.gameEngine.winner === 'player' ? 'おめでとうございます！' : 'あなたの負けです。';
        
        resultDiv.innerHTML = `
            <div class="result-title">${winner}の勝利</div>
            <div class="result-message">${message}</div>
            <div class="result-buttons">
                <button class="button" id="backToDeckBtn">デッキビルダーに戻る</button>
            </div>
        `;
        
        document.body.appendChild(resultDiv);
        
        document.getElementById('backToDeckBtn').addEventListener('click', () => {
            resultDiv.remove();
            if (this.onGameEnd) {
                this.onGameEnd();
            }
        });
    }

    /**
     * Show card action menu
     */
    showCardActionMenu(card, cardElement) {
        const currentPlayer = this.gameEngine.getCurrentPlayer();
        if (currentPlayer !== this.gameEngine.player) return;
        
        const menu = document.createElement('div');
        menu.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #0b5394;
            border: 3px solid #52c41a;
            border-radius: 12px;
            padding: 20px;
            z-index: 10000;
            min-width: 250px;
            text-align: center;
            box-shadow: 0 0 20px rgba(0,0,0,0.8);
        `;
        
        menu.innerHTML = `
            <div style="font-size:18px;font-weight:bold;color:#52c41a;margin-bottom:15px;">${card.name}</div>
            <div style="font-size:12px;color:#a0d911;margin-bottom:15px;">
                コスト: ${card.cost} | 
                ${card.type === 'CHARACTER' ? `攻撃: ${card.attack} 体力: ${card.hp}` : '魔法'}
            </div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button class="button" style="flex:1;min-width:100px;" id="playCardBtn">${card.type === 'MAGIC' ? '使う' : '場に出す'}</button>
                <button class="secondary-button" style="flex:1;min-width:100px;" id="chargeCardBtn">マナチャージ</button>
                <button class="secondary-button" style="flex:1;min-width:100px;" id="cancelBtn">キャンセル</button>
            </div>
        `;
        
        document.body.appendChild(menu);
        
        menu.querySelector('#playCardBtn').addEventListener('click', () => {
            if (card.type === CardType.MAGIC && this.requiresTargetSelection(card)) {
                this.promptMagicTarget(card);
            } else {
                this.playCard(card);
            }
            menu.remove();
        });
        
        menu.querySelector('#chargeCardBtn').addEventListener('click', () => {
            this.performManaCharge(card);
            menu.remove();
        });
        
        menu.querySelector('#cancelBtn').addEventListener('click', () => {
            menu.remove();
        });
    }

    /**
     * Set game end callback
     */
    setGameEndCallback(callback) {
        this.onGameEnd = callback;
    }
}
