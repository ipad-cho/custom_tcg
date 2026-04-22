/**
 * Card Editor Component
 */

class CardEditor {
    /**
     * Create card editor modal
     */
    static createEditorModal(card = null, onSave = null) {
        const isNewCard = !card;
        const modal = document.createElement('div');
        modal.className = 'modal active';
        
        let abilities = [];
        if (card && card.type === CardType.CHARACTER && card.ability) {
            abilities = [card.ability];
        } else if (card && card.type === CardType.MAGIC && card.abilities) {
            abilities = card.abilities;
        }
        
        const triggerKeys = Object.keys(CHARACTER_ABILITIES.triggers);
        const effectKeys = Object.keys(CHARACTER_ABILITIES.effects);
        const scopeKeys = Object.keys(MAGIC_EFFECTS.scopes);
        
        const initialType = card?.type || CardType.CHARACTER;
        const isCharacter = initialType === CardType.CHARACTER;
        const isMagic = initialType === CardType.MAGIC;
        
        const typeSelect = `
            <select class="param-select" id="cardTypeSelect">
                <option value="${CardType.CHARACTER}" ${!card || card.type === CardType.CHARACTER ? 'selected' : ''}>キャラクターカード</option>
                <option value="${CardType.MAGIC}" ${card && card.type === CardType.MAGIC ? 'selected' : ''}>魔法カード</option>
            </select>
        `;
        
        let characterContent = '';
        let magicContent = '';
        
        if (!card || card.type === CardType.CHARACTER) {
            const trigger = abilities[0]?.trigger || '';
            const effect = abilities[0]?.effect || '';
            const x = abilities[0]?.x || 0;
            
            characterContent = `
                <div class="param-group">
                    <label class="param-label">名前</label>
                    <input type="text" class="param-input" id="cardName" value="${card?.name || ''}" placeholder="カード名">
                </div>
                
                <div class="param-group">
                    <label class="param-label">攻撃力 (Attack)</label>
                    <input type="number" class="param-input" id="cardAttack" value="${card?.attack || 1}" min="0" max="10">
                </div>
                
                <div class="param-group">
                    <label class="param-label">体力 (HP)</label>
                    <input type="number" class="param-input" id="cardHP" value="${card?.hp || 1}" min="1" max="10">
                </div>
                
                <div class="ability-section">
                    <div class="ability-header">能力設定</div>
                    
                    <div class="param-group">
                        <label class="param-label">発動条件</label>
                        <select class="param-select" id="abilityTrigger">
                            <option value="" ${trigger === '' ? 'selected' : ''}>能力なし</option>
                            ${triggerKeys.map(key => `
                                <option value="${key}" ${trigger === key ? 'selected' : ''}>
                                    ${CHARACTER_ABILITIES.triggers[key].name}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="param-group">
                        <label class="param-label">効果</label>
                        <select class="param-select" id="abilityEffect">
                            <option value="" ${effect === '' ? 'selected' : ''}>なし</option>
                            ${effectKeys.map(key => `
                                <option value="${key}" ${effect === key ? 'selected' : ''}>
                                    ${CHARACTER_ABILITIES.effects[key].name}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="param-group">
                        <label class="param-label">効果変数 (x)</label>
                        <input type="number" class="param-input" id="abilityX" value="${x}" min="0" max="20">
                    </div>
                </div>
            `;
        }
        
        if (!card || card.type === CardType.MAGIC) {
            const ability1 = abilities[0] || { scope: scopeKeys[0], effect: '', x: 0 };
            const ability2 = abilities[1] || { scope: scopeKeys[0], effect: '', x: 0 };
            
            magicContent = `
                <div class="param-group">
                    <label class="param-label">名前</label>
                    <input type="text" class="param-input" id="cardName" value="${card?.name || ''}" placeholder="カード名">
                </div>
                
                <div class="ability-section">
                    <div class="ability-header">効果1</div>
                    
                    <div class="param-group">
                        <label class="param-label">効果範囲</label>
                        <select class="param-select" id="abilityScope1">
                            ${scopeKeys.map(key => `
                                <option value="${key}" ${ability1.scope === key ? 'selected' : ''}>
                                    ${MAGIC_EFFECTS.scopes[key].name}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="param-group">
                        <label class="param-label">効果</label>
                        <select class="param-select" id="abilityEffect1">
                            <option value="">選択してください</option>
                        </select>
                    </div>
                    
                    <div class="param-group">
                        <label class="param-label">効果変数 (x)</label>
                        <input type="number" class="param-input" id="abilityX1" value="${ability1.x || 0}" min="0" max="20">
                    </div>
                </div>
                
                <div class="ability-section">
                    <div class="ability-header">効果2（オプション）</div>
                    
                    <div class="param-group">
                        <label class="param-label">効果範囲</label>
                        <select class="param-select" id="abilityScope2">
                            ${scopeKeys.map(key => `
                                <option value="${key}" ${ability2.scope === key ? 'selected' : ''}>
                                    ${MAGIC_EFFECTS.scopes[key].name}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="param-group">
                        <label class="param-label">効果</label>
                        <select class="param-select" id="abilityEffect2">
                            <option value="">選択してください</option>
                        </select>
                    </div>
                    
                    <div class="param-group">
                        <label class="param-label">効果変数 (x)</label>
                        <input type="number" class="param-input" id="abilityX2" value="${ability2.x || 0}" min="0" max="20">
                    </div>
                </div>
            `;
        }
        
        const costDisplay = card ? card.cost || Helper.calculateCharacterCost(card.attack || 0, card.hp || 1, 0) : 0;
        
        modal.innerHTML = `
            <div class="modal-content">
                <span class="modal-close" onclick="this.parentElement.parentElement.remove()">×</span>
                <div class="modal-header">${isNewCard ? '新規カード作成' : 'カード編集'}</div>
                
                <div class="card-params">
                    <div class="param-group">
                        <label class="param-label">カードタイプ</label>
                        ${typeSelect}
                    </div>
                    
                    <div id="characterEditor" style="display:${isCharacter ? 'grid' : 'none'};">
                        ${characterContent}
                    </div>
                    
                    <div id="magicEditor" style="display:${isMagic ? 'grid' : 'none'};">
                        ${magicContent}
                    </div>
                    
                    <div class="param-group">
                        <label class="param-label">コスト（自動計算）</label>
                        <input type="number" class="param-input" id="cardCost" disabled value="${card?.cost || costDisplay}">
                    </div>
                </div>
                
                <div class="editor-buttons">
                    <button class="button" id="saveBtn">保存</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Set up event listeners
        const typeSelect_el = modal.querySelector('#cardTypeSelect');
        const charEditor = modal.querySelector('#characterEditor');
        const magicEditor = modal.querySelector('#magicEditor');
        const saveBtn = modal.querySelector('#saveBtn');
        const costInput = modal.querySelector('#cardCost');
        
        // Set up scope change listeners for magic cards (define early for reuse)
        const updateEffectOptions = (scopeId, effectSelectId) => {
            const scope = MAGIC_EFFECTS.scopes[scopeId];
            const effectSelect = modal.querySelector(`#${effectSelectId}`);
            if (!effectSelect || !scope) return;
            
            const previousValue = effectSelect.value;
            effectSelect.innerHTML = '<option value="">選択してください</option>';
            const effects = scope.target === 'player' ? MAGIC_EFFECTS.playerEffects : MAGIC_EFFECTS.cardEffects;
            Object.keys(effects).forEach(key => {
                const effect = effects[key];
                const option = document.createElement('option');
                option.value = key;
                option.textContent = effect.name;
                if (key === previousValue) {
                    option.selected = true;
                }
                effectSelect.appendChild(option);
            });
        };

        // Helper to update character effect options based on trigger
        const updateCharacterEffectOptions = (triggerId) => {
            const effectSelect = modal.querySelector('#abilityEffect');
            if (!effectSelect) return;
            
            const previousValue = effectSelect.value;
            effectSelect.innerHTML = '<option value="">なし</option>';
            
            // Filter effects that are valid for this trigger
            Object.keys(CHARACTER_ABILITIES.effects).forEach(key => {
                const effect = CHARACTER_ABILITIES.effects[key];
                // If no trigger selected (new card), show all effects
                // Otherwise, filter by allowed triggers
                if (!triggerId || !effect.allowOnlyWithTriggers || effect.allowOnlyWithTriggers.includes(triggerId)) {
                    const option = document.createElement('option');
                    option.value = key;
                    option.textContent = effect.name;
                    if (key === previousValue) {
                        option.selected = true;
                    }
                    effectSelect.appendChild(option);
                }
            });
        };
        
        // Helper to set up magic card listeners
        const setupMagicCardListeners = () => {
            const scope1Select = modal.querySelector('#abilityScope1');
            const scope2Select = modal.querySelector('#abilityScope2');
            
            if (scope1Select) {
                scope1Select.addEventListener('change', (e) => {
                    updateEffectOptions(e.target.value, 'abilityEffect1');
                });
                
                // Initial update
                updateEffectOptions(scope1Select.value, 'abilityEffect1');
            }
            
            if (scope2Select) {
                scope2Select.addEventListener('change', (e) => {
                    updateEffectOptions(e.target.value, 'abilityEffect2');
                });
                
                // Initial update
                updateEffectOptions(scope2Select.value, 'abilityEffect2');
            }
        };
        
        // Handle type change
        if (typeSelect_el) {
            typeSelect_el.addEventListener('change', (e) => {
                if (e.target.value === CardType.CHARACTER) {
                    charEditor.style.display = 'grid';
                    magicEditor.style.display = 'none';
                    // Update effect options when switching to character card
                    const triggerSelect = modal.querySelector('#abilityTrigger');
                    if (triggerSelect && triggerSelect.value) {
                        updateCharacterEffectOptions(triggerSelect.value);
                    }
                } else {
                    charEditor.style.display = 'none';
                    magicEditor.style.display = 'grid';
                    // Re-initialize magic card listeners when switching to magic
                    setTimeout(() => setupMagicCardListeners(), 0);
                }
                updateCost();
            });
        }
        
        // Handle ability trigger change for character cards
        const abilityTriggerSelect = modal.querySelector('#abilityTrigger');
        if (abilityTriggerSelect) {
            abilityTriggerSelect.addEventListener('change', (e) => {
                if (e.target.value) {
                    updateCharacterEffectOptions(e.target.value);
                } else {
                    // If trigger is cleared, show all effects
                    const effectSelect = modal.querySelector('#abilityEffect');
                    if (effectSelect) {
                        const previousValue = effectSelect.value;
                        effectSelect.innerHTML = '<option value="">なし</option>';
                        Object.keys(CHARACTER_ABILITIES.effects).forEach(key => {
                            const effect = CHARACTER_ABILITIES.effects[key];
                            const option = document.createElement('option');
                            option.value = key;
                            option.textContent = effect.name;
                            if (key === previousValue) {
                                option.selected = true;
                            }
                            effectSelect.appendChild(option);
                        });
                    }
                }
                updateCost();
            });
            // Initialize effect options on load
            if (abilityTriggerSelect.value) {
                updateCharacterEffectOptions(abilityTriggerSelect.value);
            }
        }
        
        // Update cost calculation
        const updateCost = () => {
            const type = typeSelect_el.value;
            if (type === CardType.CHARACTER) {
                const attack = parseInt(modal.querySelector('#cardAttack').value) || 0;
                const hp = parseInt(modal.querySelector('#cardHP').value) || 1;
                const trigger = modal.querySelector('#abilityTrigger').value;
                const effect = modal.querySelector('#abilityEffect').value;
                const x = parseInt(modal.querySelector('#abilityX').value) || 0;
                let effectValue = 0;
                if (trigger && effect) {
                    const triggerData = CHARACTER_ABILITIES.triggers[trigger];
                    const effectData = CHARACTER_ABILITIES.effects[effect];
                    effectValue = Helper.calculateEffectValue(triggerData.e, effectData.a, x, effectData.c);
                }
                const cost = Helper.calculateCharacterCost(attack, hp, effectValue);
                costInput.value = cost;
            } else if (type === CardType.MAGIC) {
                const scope1 = modal.querySelector('#abilityScope1')?.value;
                const effect1 = modal.querySelector('#abilityEffect1')?.value;
                const x1 = parseInt(modal.querySelector('#abilityX1').value) || 0;
                const scope2 = modal.querySelector('#abilityScope2')?.value;
                const effect2 = modal.querySelector('#abilityEffect2')?.value;
                const x2 = parseInt(modal.querySelector('#abilityX2').value) || 0;
                let cost = 0;

                if (scope1 && effect1) {
                    const scopeData1 = MAGIC_EFFECTS.scopes[scope1];
                    const effectData1 = scopeData1.target === 'player' ? MAGIC_EFFECTS.playerEffects[effect1] : MAGIC_EFFECTS.cardEffects[effect1];
                    if (effectData1) {
                        cost += Helper.calculateMagicCost(scopeData1.e, effectData1.a, x1, effectData1.c);
                    }
                }
                if (scope2 && effect2) {
                    const scopeData2 = MAGIC_EFFECTS.scopes[scope2];
                    const effectData2 = scopeData2.target === 'player' ? MAGIC_EFFECTS.playerEffects[effect2] : MAGIC_EFFECTS.cardEffects[effect2];
                    if (effectData2) {
                        cost += Helper.calculateMagicCost(scopeData2.e, effectData2.a, x2, effectData2.c);
                    }
                }
                costInput.value = cost;
            }
        };
        
        modal.querySelectorAll('#cardAttack, #cardHP, #abilityTrigger, #abilityEffect, #abilityX, #abilityScope1, #abilityEffect1, #abilityX1, #abilityScope2, #abilityEffect2, #abilityX2').forEach(el => {
            if (el) {
                el.addEventListener('change', updateCost);
            }
        });
        
        // Save button
        saveBtn.addEventListener('click', () => {
            const type = typeSelect_el.value;
            const name = modal.querySelector('#cardName').value || 'Unnamed Card';
            
            let newCard;
            
            if (type === CardType.CHARACTER) {
                const attack = parseInt(modal.querySelector('#cardAttack').value) || 1;
                const hp = parseInt(modal.querySelector('#cardHP').value) || 1;
                const trigger = modal.querySelector('#abilityTrigger').value;
                const effect = modal.querySelector('#abilityEffect').value;
                const x = parseInt(modal.querySelector('#abilityX').value) || 0;
                
                // Validate effect trigger combination
                let ability = null;
                if (trigger && effect) {
                    const effectData = CHARACTER_ABILITIES.effects[effect];
                    if (effectData.allowOnlyWithTriggers && !effectData.allowOnlyWithTriggers.includes(trigger)) {
                        alert(`「${CHARACTER_ABILITIES.effects[effect].name}」は「${CHARACTER_ABILITIES.triggers[trigger].name}」と組み合わせることはできません`);
                        return;
                    }
                    ability = { trigger, effect, x };
                }
                
                let effectValue = 0;
                if (ability) {
                    const triggerData = CHARACTER_ABILITIES.triggers[ability.trigger];
                    const effectData = CHARACTER_ABILITIES.effects[ability.effect];
                    effectValue = Helper.calculateEffectValue(triggerData.e, effectData.a, ability.x, effectData.c);
                }
                const cost = Helper.calculateCharacterCost(attack, hp, effectValue);
                
                if (card) {
                    newCard = card.clone();
                    newCard.name = name;
                    newCard.attack = attack;
                    newCard.hp = hp;
                    newCard.currentHp = hp;
                    newCard.maxHp = hp;
                    newCard.cost = cost;
                    newCard.ability = ability;
                } else {
                    newCard = new CharacterCard(
                        Helper.generateUniqueId(),
                        name,
                        cost,
                        attack,
                        hp,
                        ability
                    );
                }
            } else {
                const scope1 = modal.querySelector('#abilityScope1').value;
                const effect1 = modal.querySelector('#abilityEffect1').value;
                const x1 = parseInt(modal.querySelector('#abilityX1').value) || 0;
                
                const scope2 = modal.querySelector('#abilityScope2').value;
                const effect2 = modal.querySelector('#abilityEffect2').value;
                const x2 = parseInt(modal.querySelector('#abilityX2').value) || 0;
                
                if (!effect1) {
                    alert('魔法カードは最低1つの効果を設定してください');
                    return;
                }
                
                const ability1 = { scope: scope1, effect: effect1, x: x1 };
                const ability2 = effect2 ? { scope: scope2, effect: effect2, x: x2 } : null;
                const abilities = [ability1];
                if (ability2) {
                    abilities.push(ability2);
                }
                
                const scopeData1 = MAGIC_EFFECTS.scopes[scope1];
                const effectData1 = scopeData1.target === 'player'
                    ? MAGIC_EFFECTS.playerEffects[effect1]
                    : MAGIC_EFFECTS.cardEffects[effect1];
                const scopeData2 = ability2 ? MAGIC_EFFECTS.scopes[scope2] : null;
                const effectData2 = ability2 && scopeData2
                    ? (scopeData2.target === 'player'
                        ? MAGIC_EFFECTS.playerEffects[effect2]
                        : MAGIC_EFFECTS.cardEffects[effect2])
                    : null;
                
                let cost = 0;
                if (effectData1) {
                    cost += Helper.calculateMagicCost(scopeData1.e, effectData1.a, x1, effectData1.c);
                }
                if (effectData2 && scopeData2) {
                    cost += Helper.calculateMagicCost(scopeData2.e, effectData2.a, x2, effectData2.c);
                }
                
                if (card) {
                    newCard = card.clone();
                    newCard.name = name;
                    newCard.cost = cost;
                    newCard.abilities = abilities;
                } else {
                    newCard = new MagicCard(
                        Helper.generateUniqueId(),
                        name,
                        cost,
                        abilities
                    );
                }
            }
            
            if (onSave) {
                onSave(newCard, card); // Pass old card for update detection
            }
            modal.remove();
        });
        
        // Set up scope change listeners for magic cards
        setupMagicCardListeners();
        
        return modal;
    }
}
