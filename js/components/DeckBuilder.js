/**
 * Deck Builder Component
 */

class DeckBuilder {
    constructor(container, deck = null) {
        this.container = container;
        this.deck = deck ? deck.clone() : new Deck();
        this.selectedCard = null;
        this.characterImages = [];
        this.init();
    }

    /**
     * Initialize
     */
    async init() {
        // Load character images
        this.characterImages = await this.loadCharacterImages();
        this.render();
    }

    /**
     * Load character images
     */
    async loadCharacterImages() {
        try {
            // Use pre-generated image list for GitHub Pages compatibility
            if (typeof CHARACTER_IMAGE_FILES !== 'undefined' && CHARACTER_IMAGE_FILES.length > 0) {
                const images = CHARACTER_IMAGE_FILES.map(filename => CHARACTER_IMAGES_PATH + filename);
                return images;
            }
            
            // Fallback for development: try directory listing
            const response = await fetch(CHARACTER_IMAGES_PATH);
            const html = await response.text();
            
            // Parse HTML to extract all PNG files
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            
            const images = [];
            const links = doc.querySelectorAll('a');
            links.forEach(link => {
                const href = link.getAttribute('href');
                if (href && href.endsWith('.png') && !href.includes('/')) {
                    images.push(CHARACTER_IMAGES_PATH + href);
                }
            });
            
            // Sort images for consistency
            images.sort();
            
            return images.length > 0 ? images : [];
        } catch (error) {
            console.error('Error loading character images:', error);
            return [];
        }
    }

    /**
     * Render deck builder UI
     */
    render() {
        this.container.innerHTML = '';
        
        const screen = document.createElement('div');
        screen.className = 'deck-builder-screen';
        
        // Header
        const header = document.createElement('div');
        header.className = 'deck-header';
        
        const deckInfo = this.deck.getInfo();
        header.innerHTML = `
            <div>
                <span class="deck-count">現在のデッキ枚数: ${deckInfo.totalCards}</span>
                <span style="margin-left:20px; font-size:12px;color:#a0d911;">
                    キャラクター: ${deckInfo.characterCount} | 魔法: ${deckInfo.magicCount}
                </span>
            </div>
            <div>
                <button class="button" id="newCharacterCardBtn">新規キャラクター作成</button>
                <button class="button" id="newMagicCardBtn">新規魔法作成</button>
                <button class="button" id="battleStartBtn" ${!deckInfo.isValid ? 'disabled' : ''}>バトルスタートボタン</button>
            </div>
        `;
        screen.appendChild(header);
        
        // Main content
        const main = document.createElement('div');
        main.className = 'deck-main';
        
        // Left sidebar
        const leftSidebar = document.createElement('div');
        leftSidebar.className = 'deck-sidebar';
        leftSidebar.innerHTML = `
            <div class="deck-sidebar-button">
                <button class="button" style="width:100%;" id="randomCardBtn">ランダム追加</button>
            </div>
            <div class="deck-sidebar-button">
                <button class="secondary-button" style="width:100%;" id="duplicateBtn">複製</button>
            </div>
            <div class="deck-sidebar-button">
                <button class="secondary-button" style="width:100%;background:#d4380d;" id="editBtn">編集</button>
            </div>
            <div class="deck-sidebar-button">
                <button class="secondary-button" style="width:100%;background:#a8071a;" id="deleteBtn" disabled>削除</button>
            </div>
        `;
        main.appendChild(leftSidebar);
        
        // Center editor
        const centerEditor = document.createElement('div');
        centerEditor.className = 'card-editor-section';
        centerEditor.innerHTML = `
            <h3>カードのパラメータ設定</h3>
            <div id="editorContent">
                <div style="text-align:center;color:#a0d911;margin-top:40px;">
                    カードを選択してください
                </div>
            </div>
        `;
        main.appendChild(centerEditor);
        
        // Right sidebar - Deck list
        const rightSidebar = document.createElement('div');
        rightSidebar.className = 'deck-sidebar';
        rightSidebar.style.flex = '0.8';
        
        const deckListContainer = document.createElement('div');
        deckListContainer.innerHTML = '<h3 style="margin-bottom:10px;color:#52c41a;">自分の山札</h3>';
        
        const deckList = document.createElement('div');
        deckList.className = 'deck-list';
        
        this.deck.cards.forEach(card => {
            const cardItem = document.createElement('div');
            cardItem.className = 'deck-card-item';
            cardItem.id = `deck-card-${card.id}`;
            
            let costColor = '#52c41a';
            if (card.cost <= 2) costColor = '#1890ff';
            else if (card.cost >= 7) costColor = '#ff4d4f';
            
            cardItem.innerHTML = `
                <div style="color:${costColor};font-weight:bold;font-size:16px;">${card.cost}</div>
                <div style="font-size:10px;margin:3px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${card.name}</div>
                <div style="font-size:9px;color:#a0d911;">${card.type === CardType.CHARACTER ? '⭐キャラ' : '✦魔法'}</div>
                <div class="deck-card-count">×1</div>
            `;
            
            cardItem.addEventListener('click', () => {
                this.selectCard(card, cardItem);
            });
            
            deckList.appendChild(cardItem);
        });
        
        if (this.deck.cards.length === 0) {
            deckList.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#a0d911;padding:20px;">カードがありません</div>';
        }
        
        deckListContainer.appendChild(deckList);
        rightSidebar.appendChild(deckListContainer);
        main.appendChild(rightSidebar);
        
        screen.appendChild(main);
        
        // Footer
        const footer = document.createElement('div');
        footer.className = 'deck-footer';
        footer.innerHTML = `
            <button class="secondary-button" id="saveBtn">デッキ保存</button>
            <button class="secondary-button" id="loadBtn">デッキ読込</button>
            <button class="secondary-button" id="clearBtn">クリア</button>
        `;
        screen.appendChild(footer);
        
        this.container.appendChild(screen);
        
        // Attach event listeners
        this.attachEventListeners();
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // New character card button
        document.getElementById('newCharacterCardBtn').addEventListener('click', () => {
            this.createNewCard(CardType.CHARACTER);
        });
        
        // New magic card button
        document.getElementById('newMagicCardBtn').addEventListener('click', () => {
            this.createNewCard(CardType.MAGIC);
        });
        
        // Random card button - with hold-to-repeat functionality
        const randomCardBtn = document.getElementById('randomCardBtn');
        let holdInterval = null;
        
        const startHoldAdd = () => {
            if (this.deck.isValid()) {
                return; // Already full, don't start
            }
            this.addRandomCard();
            holdInterval = setInterval(() => {
                if (this.deck.isValid()) {
                    clearInterval(holdInterval);
                    holdInterval = null;
                } else {
                    this.addRandomCard();
                }
            }, 100);
        };
        
        randomCardBtn.addEventListener('mousedown', () => {
            startHoldAdd();
        });
        
        randomCardBtn.addEventListener('mouseup', () => {
            if (holdInterval) {
                clearInterval(holdInterval);
                holdInterval = null;
            }
        });
        
        randomCardBtn.addEventListener('mouseleave', () => {
            if (holdInterval) {
                clearInterval(holdInterval);
                holdInterval = null;
            }
        });
        
        // Battle start button
        document.getElementById('battleStartBtn').addEventListener('click', async () => {
            if (this.onBattleStart) {
                await this.onBattleStart(this.deck);
            }
        });
        
        // Edit button
        const editBtn = document.getElementById('editBtn');
        editBtn.addEventListener('click', () => {
            if (this.selectedCard) {
                this.editCard(this.selectedCard);
            }
        });
        editBtn.disabled = !this.selectedCard;
        
        // Delete button
        const deleteBtn = document.getElementById('deleteBtn');
        deleteBtn.addEventListener('click', () => {
            if (this.selectedCard && confirm('選択したカードを削除してもよろしいですか?')) {
                this.deck.removeCard(this.selectedCard.id);
                this.selectedCard = null;
                this.render();
            }
        });
        deleteBtn.disabled = !this.selectedCard;
        
        // Duplicate button
        document.getElementById('duplicateBtn').addEventListener('click', () => {
            if (this.selectedCard) {
                this.duplicateCard(this.selectedCard);
            }
        });
        
        // Save deck
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveDeck();
        });
        
        // Load deck
        document.getElementById('loadBtn').addEventListener('click', () => {
            this.loadDeck();
        });
        
        // Clear deck
        document.getElementById('clearBtn').addEventListener('click', () => {
            if (confirm('デッキを全てクリアしてもよろしいですか?')) {
                this.deck.clear();
                this.selectedCard = null;
                this.render();
            }
        });
    }

    /**
     * Create new card
     */
    createNewCard(cardType) {
        let newCard;
        
        if (cardType === CardType.CHARACTER) {
            newCard = Helper.generateRandomCharacterCard();
            if (this.characterImages.length > 0) {
                newCard.image = Helper.getRandomElement(this.characterImages);
            }
        } else {
            newCard = Helper.generateRandomMagicCard();
        }
        
        CardEditor.createEditorModal(newCard, (card) => {
            if (this.deck.addCard(card)) {
                this.render();
            } else {
                alert('デッキが満杯です');
            }
        });
    }

    /**
     * Add random card
     */
    addRandomCard() {
        if (!this.deck.isValid()) {
            const cardType = Math.random() < 0.7 ? CardType.CHARACTER : CardType.MAGIC;
            let newCard;
            
            if (cardType === CardType.CHARACTER) {
                newCard = Helper.generateRandomCharacterCard();
                if (this.characterImages.length > 0) {
                    newCard.image = Helper.getRandomElement(this.characterImages);
                }
            } else {
                newCard = Helper.generateRandomMagicCard();
            }
            
            if (this.deck.addCard(newCard)) {
                this.render();
            }
        } else {
            alert('デッキが満杯です');
        }
    }

    /**
     * Select card for editing
     */
    selectCard(card, element) {
        // Remove previous selection
        document.querySelectorAll('.deck-card-item.selected').forEach(el => {
            el.classList.remove('selected');
        });
        
        this.selectedCard = card;
        element.classList.add('selected');
        
        // Enable edit/delete buttons
        const editBtn = document.getElementById('editBtn');
        const deleteBtn = document.getElementById('deleteBtn');
        if (editBtn) editBtn.disabled = false;
        if (deleteBtn) deleteBtn.disabled = false;
        
        // Update editor display
        const editorContent = document.getElementById('editorContent');
        
        if (card.type === CardType.CHARACTER) {
            let abilityHtml = '';
            if (card.ability && card.ability.trigger && card.ability.effect) {
                const trigger = CHARACTER_ABILITIES.triggers[card.ability.trigger];
                const effect = CHARACTER_ABILITIES.effects[card.ability.effect];
                abilityHtml = `
                    <div class="ability-section">
                        <div class="ability-header">能力</div>
                        <div class="ability-item" style="font-size:12px;">
                            <strong>${trigger.name}</strong>
                        </div>
                        <div class="ability-item" style="font-size:12px;">
                            ${effect.name.replace('x', card.ability.x)}
                        </div>
                        <div class="ability-item" style="font-size:11px;color:#a0d911;">
                            効果値: ${Helper.calculateEffectValue(trigger.e, effect.a, card.ability.x, effect.c).toFixed(2)}
                        </div>
                    </div>
                `;
            } else {
                abilityHtml = `
                    <div class="ability-section">
                        <div class="ability-header">能力</div>
                        <div class="ability-item" style="font-size:12px;color:#a0d911;">なし</div>
                    </div>
                `;
            }
            
            editorContent.innerHTML = `
                <div style="text-align:center;margin-bottom:20px;">
                    <div style="font-size:20px;font-weight:bold;color:#52c41a;margin-bottom:10px;">${card.name}</div>
                    ${card.image ? `<img src="${card.image}" alt="${card.name}" style="max-width:100%;max-height:200px;border-radius:6px;margin-bottom:10px;">` : ''}
                </div>
                
                <div class="ability-section">
                    <div class="ability-header">基本ステータス</div>
                    <div class="ability-item">コスト: <strong style="color:#52c41a;">${card.cost}</strong></div>
                    <div class="ability-item">攻撃力: <strong style="color:#ff4d4f;">${card.attack}</strong></div>
                    <div class="ability-item">体力: <strong style="color:#2db91d;">${card.hp}</strong></div>
                </div>
                
                ${abilityHtml}
            `;
        } else {
            let abilitiesHtml = '';
            card.abilities.forEach((ability, idx) => {
                const scope = MAGIC_EFFECTS.scopes[ability.scope];
                const effectData = MAGIC_EFFECTS.playerEffects[ability.effect] || MAGIC_EFFECTS.cardEffects[ability.effect];
                
                abilitiesHtml += `
                    <div class="ability-section">
                        <div class="ability-header">効果${idx + 1}</div>
                        <div class="ability-item" style="font-size:12px;">
                            <strong>${scope.name}</strong>
                        </div>
                        <div class="ability-item" style="font-size:12px;">
                            ${effectData.name.replace('x', ability.x)}
                        </div>
                    </div>
                `;
            });
            
            editorContent.innerHTML = `
                <div style="text-align:center;margin-bottom:20px;">
                    <div style="font-size:20px;font-weight:bold;color:#a0d911;margin-bottom:10px;">${card.name}</div>
                    <div style="font-size:14px;color:#52c41a;">魔法カード</div>
                </div>
                
                <div class="ability-section">
                    <div class="ability-header">基本情報</div>
                    <div class="ability-item">コスト: <strong style="color:#52c41a;">${card.cost}</strong></div>
                </div>
                
                ${abilitiesHtml}
            `;
        }
    }

    /**
     * Edit card
     */
    editCard(card) {
        CardEditor.createEditorModal(card, (updatedCard, oldCard) => {
            this.deck.updateCard(oldCard.id, updatedCard);
            this.render();
        });
    }

    /**
     * Duplicate card
     */
    duplicateCard(card) {
        if (this.deck.duplicateCard(card.id)) {
            this.render();
        } else {
            alert('デッキが満杯です');
        }
    }

    /**
     * Save deck to localStorage
     */
    saveDeck() {
        if (!this.deck.isValid()) {
            alert('デッキが40枚でありません');
            return;
        }
        
        const deckData = this.deck.toJSON();
        localStorage.setItem('playerDeck', JSON.stringify(deckData));
        alert('デッキを保存しました');
    }

    /**
     * Load deck from localStorage
     */
    loadDeck() {
        const deckData = localStorage.getItem('playerDeck');
        if (deckData) {
            this.deck = Deck.fromJSON(JSON.parse(deckData));
            this.render();
            alert('デッキを読み込みました');
        } else {
            alert('保存されたデッキがありません');
        }
    }

    /**
     * Set battle start callback
     */
    setBattleStartCallback(callback) {
        this.onBattleStart = callback;
    }
}
