/**
 * Game Engine - Core game logic
 */

class GameEngine {
    constructor(playerDeck, cpuDeck) {
        this.player = new Player('Player', false);
        this.cpu = new Player('CPU', true);
        this.currentTurn = null; // 'player' or 'cpu'
        this.gamePhase = GamePhase.DRAW;
        this.gameOver = false;
        this.winner = null;
        this.actionLog = [];
        this.manaChargedThisTurn = false;
        this.onTurnChange = null; // Callback for turn changes
        
        // Initialize players with decks
        playerDeck.shuffle();
        cpuDeck.shuffle();
        this.player.initGameDeck(playerDeck);
        this.cpu.initGameDeck(cpuDeck);
        
        // Randomly determine who goes first
        this.currentTurn = Math.random() < 0.5 ? 'player' : 'cpu';
    }

    /**
     * Get current player
     */
    getCurrentPlayer() {
        return this.currentTurn === 'player' ? this.player : this.cpu;
    }

    /**
     * Get opponent
     */
    getOpponent() {
        return this.currentTurn === 'player' ? this.cpu : this.player;
    }

    /**
     * Start turn - execute phase steps
     */
    startTurn() {
        this.manaChargedThisTurn = false;
        const currentPlayer = this.getCurrentPlayer();
        this.actionLog.push(`${currentPlayer.name}のターン開始`);
        
        // Initial setup on first turn
        if (this.actionLog.length === 1) {
            // Draw initial hand if not already drawn
            if (currentPlayer.getHand().length === 0) {
                for (let i = 0; i < GAME_CONSTANTS.INITIAL_HAND_SIZE; i++) {
                    currentPlayer.drawCard();
                }
            }
            // Opponent also draws if on their first turn
            const opponent = this.getOpponent();
            if (opponent.getHand().length === 0) {
                for (let i = 0; i < GAME_CONSTANTS.INITIAL_HAND_SIZE; i++) {
                    opponent.drawCard();
                }
            }
        }
        
        // Phase 1: Draw
        if (!currentPlayer.drawCard()) {
            // No cards left - player loses
            this.endGame(currentPlayer === this.player ? 'cpu' : 'player');
            return;
        }
        
        // Phase 2: Refresh mana
        currentPlayer.refreshMana();
        
        // Phase 3: Untap
        currentPlayer.untapAll();

        // Apply turn-start triggers for characters on the field
        currentPlayer.getField().forEach(card => {
            this.applyCharacterAbilityTrigger(card, currentPlayer, this.getOpponent(), 'TURN_START');
        });
        
        // Phase 4: Action
        this.gamePhase = GamePhase.ACTION;

        // Notify observers when the turn is ready
        if (this.onTurnChange) {
            this.onTurnChange(this.currentTurn);
        }

        // If CPU is active, execute CPU AI
        if (this.currentTurn === 'cpu' && !this.gameOver) {
            setTimeout(() => this.executeCPUTurn(), 500);
        }
    }

    /**
     * Play character card
     */
    playCharacterCard(cardId) {
        const currentPlayer = this.getCurrentPlayer();
        const opponent = this.getOpponent();
        const card = currentPlayer.getHand().find(c => c.id === cardId && c.type === CardType.CHARACTER);
        
        if (!card) return false;
        if (currentPlayer.mana < card.cost) return false;
        
        if (currentPlayer.playCard(cardId)) {
            this.actionLog.push(`${currentPlayer.name} played ${card.name}`);
            this.applyCharacterAbilityTrigger(card, currentPlayer, opponent, 'PLAY');
            return true;
        }
        return false;
    }

    /**
     * Play magic card
     */
    playMagicCard(cardId, targetId = null) {
        const currentPlayer = this.getCurrentPlayer();
        const opponent = this.getOpponent();
        const card = currentPlayer.getHand().find(c => c.id === cardId && c.type === CardType.MAGIC);
        
        if (!card) return false;
        if (currentPlayer.mana < card.cost) return false;
        
        // Remove from hand and pay mana
        const removed = currentPlayer.gameDeck.removeFromHand(cardId);
        if (removed) {
            currentPlayer.mana -= card.cost;
            
            // Apply effects
            card.abilities.forEach(ability => {
                this.applyMagicEffect(ability, currentPlayer, opponent, targetId);
            });
            
            // Move to graveyard
            currentPlayer.gameDeck.graveyard.push(card);
            this.actionLog.push(`${currentPlayer.name} played magic card ${card.name}`);
            return true;
        }
        return false;
    }

    /**
     * Apply magic effect
     */
    applyMagicEffect(ability, currentPlayer, opponent, targetId) {
        const scope = MAGIC_EFFECTS.scopes[ability.scope];
        const x = ability.x || 0;
        
        if (!scope) return;
        
        // Handle player-targeting effects
        if (scope.target === 'player') {
            const targetPlayer = scope.e > 0 ? currentPlayer : opponent;
            const effectData = MAGIC_EFFECTS.playerEffects[ability.effect];
            
            if (effectData) {
                switch(ability.effect) {
                    case 'DRAW':
                        for (let i = 0; i < x; i++) {
                            targetPlayer.drawCard();
                        }
                        break;
                    case 'MILL_DECK':
                        targetPlayer.gameDeck.millDeck(x);
                        break;
                    case 'DISCARD_SELECT':
                    case 'DISCARD_RANDOM':
                        targetPlayer.gameDeck.discardRandomFromHand(x);
                        break;
                    case 'RETURN_TO_DECK_SELECT':
                    case 'RETURN_TO_DECK_RANDOM':
                        targetPlayer.gameDeck.returnRandomToDeckFromHand(x);
                        break;
                    case 'FIELD_TO_DISCARD_SELECT':
                    case 'FIELD_TO_DISCARD_RANDOM':
                        targetPlayer.gameDeck.discardRandomFromField(x);
                        break;
                    case 'FIELD_TO_HAND_SELECT':
                    case 'FIELD_TO_HAND_RANDOM':
                        targetPlayer.gameDeck.returnRandomToHandFromField(x);
                        break;
                    case 'FIELD_TO_DECK_SELECT':
                    case 'FIELD_TO_DECK_RANDOM':
                        targetPlayer.gameDeck.returnRandomToDeckFromField(x);
                        break;
                    case 'GRAVEYARD_TO_HAND_SELECT':
                    case 'GRAVEYARD_TO_HAND_RANDOM':
                        targetPlayer.gameDeck.returnRandomToHandFromGraveyard(x);
                        break;
                    case 'GRAVEYARD_TO_DECK_SELECT':
                    case 'GRAVEYARD_TO_DECK_RANDOM':
                        targetPlayer.gameDeck.returnRandomToDeckFromGraveyard(x);
                        break;
                    case 'MANA_RESTORE':
                        targetPlayer.restoreMana(x);
                        break;
                    case 'MANA_MAX_BOOST':
                        targetPlayer.boostMaxMana(x);
                        break;
                    case 'MANA_LOSE':
                        targetPlayer.mana -= x;
                        break;
                    // Add more effects as needed
                }
            }
        } 
        // Handle card-targeting effects
        else if (scope.target === 'card') {
            const targetPlayer = scope.e > 0 ? currentPlayer : opponent;
            const field = targetPlayer.getField();
            const allCardScope = scope.id === 'OWN_ALL_CARDS' || scope.id === 'OPPONENT_ALL_CARDS';
            const targetCards = allCardScope ? field : field.filter(c => c.id === targetId && c.type === CardType.CHARACTER);

            if (targetCards.length > 0) {
                const effectData = MAGIC_EFFECTS.cardEffects[ability.effect];
                if (!effectData) return;

                targetCards.forEach(targetCard => {
                    switch(ability.effect) {
                        case 'ATTACK_BOOST':
                            targetCard.attack += x;
                            break;
                        case 'ATTACK_REDUCE':
                            targetCard.attack = Math.max(0, targetCard.attack - x);
                            break;
                        case 'DAMAGE_SHIELD':
                            targetCard.damageShield += x;
                            break;
                        case 'HP_HEAL':
                            targetCard.heal(x);
                            break;
                        case 'HP_MAX_BOOST':
                            targetCard.boostMaxHp(x);
                            break;
                        case 'DAMAGE':
                            targetCard.takeDamage(x);
                            if (!targetCard.isAlive()) {
                                targetPlayer.removeFromField(targetCard.id);
                            }
                            break;
                        case 'UNTAP':
                            targetCard.untap();
                            break;
                        // Add more effects as needed
                    }
                });
            }
        }
    }

    /**
     * Apply character ability trigger effects
     */
    applyCharacterAbilityTrigger(card, owner, opponent, triggerType) {
        if (!card || !card.ability || card.ability.trigger !== triggerType) {
            return;
        }

        const effectData = CHARACTER_ABILITIES.effects[card.ability.effect];
        if (!effectData) {
            return;
        }

        const x = card.ability.x || 0;
        switch (card.ability.effect) {
            case 'DRAW':
                for (let i = 0; i < x; i++) {
                    owner.drawCard();
                }
                this.actionLog.push(`${card.name}の能力で${owner.name}は山札から${x}枚引いた`);
                break;
            case 'ATTACK_BOOST':
                card.attack += x;
                this.actionLog.push(`${card.name}の能力で攻撃力が${x}上昇した`);
                break;
            case 'HP_HEAL':
                card.heal(x);
                this.actionLog.push(`${card.name}の能力で体力が${x}回復した`);
                break;
            case 'HP_MAX_BOOST':
                card.boostMaxHp(x);
                this.actionLog.push(`${card.name}の能力で体力の最大値が${x}上昇した`);
                break;
            case 'COUNTER_DAMAGE':
                if (opponent && opponent.getField().length > 0) {
                    const target = opponent.getField()[0];
                    target.takeDamage(x);
                    this.actionLog.push(`${card.name}の能力で${target.name}に${x}ダメージ`);
                    if (!target.isAlive()) {
                        opponent.removeFromField(target.id);
                        this.actionLog.push(`${target.name}は破壊された`);
                    }
                }
                break;
            case 'MANA_RESTORE':
                owner.restoreMana(x);
                this.actionLog.push(`${card.name}の能力で${owner.name}のマナが${x}回復した`);
                break;
            case 'MANA_MAX_BOOST':
                owner.boostMaxMana(x);
                this.actionLog.push(`${card.name}の能力で${owner.name}のマナの最大値が${x}上昇した`);
                break;
            case 'DAMAGE_REDUCTION':
                // No explicit ongoing effect implementation yet
                break;
            case 'UNTAP':
                card.untap();
                this.actionLog.push(`${card.name}の能力で行動不能が解除された`);
                break;
            default:
                break;
        }
    }

    /**
     * Attack with character
     */
    attackWithCharacter(attackerId, defenderId = null) {
        const currentPlayer = this.getCurrentPlayer();
        const opponent = this.getOpponent();
        const attacker = currentPlayer.getField().find(c => c.id === attackerId && c.type === CardType.CHARACTER);
        
        if (!attacker || !attacker.canAttack()) return false;
        
        let damage = attacker.attack;
        
        let defender = null;
        if (defenderId) {
            // Attack creature
            defender = opponent.getField().find(c => c.id === defenderId && c.type === CardType.CHARACTER);
            if (!defender) return false;
            
            // Deal damage
            defender.takeDamage(damage);
            
            // Attacker gets exhausted
            attacker.exhaust();
            
            if (!defender.isAlive()) {
                opponent.removeFromField(defenderId);
                this.actionLog.push(`${attacker.name} destroyed ${defender.name}`);
            } else {
                this.actionLog.push(`${attacker.name} attacked ${defender.name} for ${damage} damage`);
            }
        } else {
            // Attack player directly
            opponent.takeDamage(damage);
            attacker.exhaust();
            this.actionLog.push(`${attacker.name} attacked player for ${damage} damage`);
            
            // Check if player is defeated
            if (!opponent.isAlive()) {
                this.endGame(currentPlayer === this.player ? 'player' : 'cpu');
            }
        }

        // Apply character ability triggers on attack
        this.applyCharacterAbilityTrigger(attacker, currentPlayer, opponent, 'ATTACK');
        if (defender && defender.ability && defender.ability.trigger === 'ATTACKED') {
            this.applyCharacterAbilityTrigger(defender, opponent, currentPlayer, 'ATTACKED');
        }
        
        return true;
    }

    /**
     * Add card to mana charge
     */
    addToManaCharge(cardId) {
        if (this.manaChargedThisTurn) return false; // Once per turn
        
        const currentPlayer = this.getCurrentPlayer();
        const card = currentPlayer.getHand().find(c => c.id === cardId);
        if (currentPlayer.addToManaCharge(cardId)) {
            this.manaChargedThisTurn = true;
            const cardName = card ? card.name : 'カード';
            this.actionLog.push(`${currentPlayer.name}は${cardName}をマナチャージに追加しました。最大マナが1増加しました。`);
            return true;
        }
        return false;
    }

    /**
     * End turn
     */
    endTurn() {
        // End current player's turn
        const currentPlayer = this.getCurrentPlayer();
        this.actionLog.push(`${currentPlayer.name}のターン終了`);
        
        // Switch turns
        this.currentTurn = this.currentTurn === 'player' ? 'cpu' : 'player';
        this.gamePhase = GamePhase.DRAW;
        this.startTurn();
    }

    /**
     * Execute CPU turn
     */
    executeCPUTurn() {
        // Simple CPU AI - play cards and attack
        // This is a basic implementation; can be improved
        
        const cpu = this.cpu;
        const player = this.player;
        
        // If CPU cannot play any card and can mana charge, do so first
        let hand = cpu.getHand();
        const playable = hand.filter(c => cpu.canPlayCard(c.id));
        if (playable.length === 0 && cpu.canDoManaCharge() && hand.length > 0) {
            const chargeCard = hand.reduce((best, current) => {
                if (!best) return current;
                return current.cost < best.cost ? current : best;
            }, null);
            if (chargeCard) {
                this.addToManaCharge(chargeCard.id);
            }
            hand = cpu.getHand();
        }

        // Play cards with available mana
        while (hand.length > 0) {
            // Check if game is over
            if (this.gameOver) break;
            
            // Find playable cards
            const playableCards = hand.filter(c => cpu.canPlayCard(c.id));
            if (playableCards.length === 0) break;
            
            // Play first playable card
            const card = playableCards[0];
            if (card.type === CardType.CHARACTER) {
                this.playCharacterCard(card.id);
            } else if (card.type === CardType.MAGIC) {
                this.playMagicCard(card.id);
            }
            
            hand = cpu.getHand();
        }
        
        // Attack with creatures
        const cpuCreatures = cpu.getFieldCreatures();
        cpuCreatures.forEach(creature => {
            // Check if game is over
            if (this.gameOver) return;
            
            if (creature.canAttack()) {
                // Check if there are defending creatures
                const playerCreatures = player.getFieldCreatures();
                if (playerCreatures.length > 0) {
                    // Attack first creature
                    this.attackWithCharacter(creature.id, playerCreatures[0].id);
                } else {
                    // Attack player directly
                    this.attackWithCharacter(creature.id);
                }
            }
        });
        
        // Return to player turn (only if game is not over)
        setTimeout(() => {
            if (!this.gameOver) {
                this.endTurn();
            }
        }, 1000);
    }

    /**
     * End game
     */
    endGame(winner) {
        this.gameOver = true;
        this.winner = winner;
    }

    /**
     * Get game state
     */
    getGameState() {
        return {
            currentTurn: this.currentTurn,
            gamePhase: this.gamePhase,
            gameOver: this.gameOver,
            winner: this.winner,
            playerInfo: this.player.getInfo(),
            cpuInfo: this.cpu.getInfo(),
            playerField: this.player.getField(),
            cpuField: this.cpu.getField(),
            playerHand: this.player.getHand(),
            actionLog: this.actionLog
        };
    }

    /**
     * Get current player game state for UI
     */
    getCurrentPlayerGameState() {
        const currentPlayer = this.getCurrentPlayer();
        const opponent = this.getOpponent();
        
        return {
            currentPlayer: currentPlayer.getInfo(),
            opponent: opponent.getInfo(),
            currentPlayerField: currentPlayer.getField(),
            opponentField: opponent.getField(),
            currentPlayerHand: currentPlayer.getHand()
        };
    }
}
