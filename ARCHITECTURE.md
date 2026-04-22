## 実装詳細とアーキテクチャ

### システムアーキテクチャ

```
┌─────────────────────────────────────────────────────────┐
│                    UI Layer (Components)                 │
│  ┌─────────────┬─────────────┬─────────────────────┐   │
│  │CardDisplay  │CardEditor   │DeckBuilder/GameBoard│   │
│  └─────────────┴─────────────┴─────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│                  Game Logic Layer                       │
│  ┌──────────┬─────────┬─────────┬─────────────────┐   │
│  │GameEngine│  Player │  Deck   │      Card       │   │
│  └──────────┴─────────┴─────────┴─────────────────┘   │
├─────────────────────────────────────────────────────────┤
│                   Data Layer                            │
│  ┌──────────────────┬──────────────────────────────┐   │
│  │ 能力定義データ   │      マジック効果データ      │   │
│  │(JSON)            │      (JSON)                   │   │
│  └──────────────────┴──────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### クラス構成

#### Card クラス階層
```
Card (基底クラス)
├── CharacterCard (キャラクターカード)
└── MagicCard (魔法カード)
```

**Card**
- id: ユニークな識別子
- type: CardType.CHARACTER | CardType.MAGIC
- name: カード名
- cost: マナコスト
- image: キャラクター画像パス

**CharacterCard** (extends Card)
- attack: 攻撃力
- hp: 体力
- currentHp: 現在の体力
- ability: { trigger, effect, x }
- isExhausted: 行動不能フラグ

**MagicCard** (extends Card)
- abilities: Array<{ scope, effect, x }>

#### Deck クラス
デッキビルダー用の完全なカード管理

- addCard()
- removeCard()
- updateCard()
- duplicateCard()
- isValid() - 40枚チェック

#### GameDeck クラス
戦闘中のデッキ管理（手札、場、捨て札）

- hand: Array<Card>
- field: Array<Card>
- graveyard: Array<Card>
- drawCard()
- playCard()

#### Player クラス
プレイヤー状態管理

- hp: 体力
- mana: 現在のマナ
- maxMana: 最大マナ
- gameDeck: GameDeck
- manaCharge: Array<Card>

#### GameEngine クラス
ゲーム全体のロジック

- 状態管理（ターン、フェーズ）
- カード使用処理
- 攻撃処理
- CPU AI

### ゲーム流れの実装

#### ターン開始
```javascript
GameEngine.startTurn()
  ├─ drawCard()           // 山札から1枚引く
  ├─ refreshMana()        // マナ回復
  ├─ untapAll()          // 行動不能解除
  └─ gamePhase = ACTION   // アクションフェーズへ
```

#### カード使用
```javascript
GameEngine.playCharacterCard(cardId)
  ├─ マナ確認
  ├─ 手札から削除
  ├─ マナ消費
  ├─ 場に追加
  └─ 召喚酔い設定

GameEngine.playMagicCard(cardId)
  ├─ マナ確認
  ├─ 手札から削除
  ├─ マナ消費
  ├─ 各効果を処理
  └─ 捨て札に移動
```

#### 攻撃処理
```javascript
GameEngine.attackWithCharacter(attackerId, defenderId)
  ├─ 攻撃力確認
  ├─ 防御対象確認
  ├─ ダメージ処理
  ├─ 攻撃者を行動不能に
  └─ 防御側がHP 0以下なら削除
```

### データ構造の例

#### キャラクターカード JSON
```javascript
{
  id: "id_1234567890_abc123def",
  type: "CHARACTER",
  name: "火炎騎士",
  cost: 3,
  attack: 2,
  hp: 3,
  currentHp: 3,
  maxHp: 3,
  ability: {
    trigger: "PLAY",
    effect: "ATTACK_BOOST",
    x: 1
  },
  image: "./characters/ComfyUI_00420_.png",
  isExhausted: false
}
```

#### 魔法カード JSON
```javascript
{
  id: "id_9876543210_xyz987uvw",
  type: "MAGIC",
  name: "大火球",
  cost: 4,
  abilities: [
    {
      scope: "OPPONENT_ALL_CARDS",
      effect: "DAMAGE",
      x: 2
    }
  ]
}
```

### イベントフロー

#### デッキビルダー
```
ユーザー入力
  ├─ 新規作成 → CardEditor (モーダル) → 保存 → Deck更新
  ├─ ランダム追加 → Helper.generateRandomCard → Deck追加
  ├─ 編集 → CardEditor (モーダル) → 保存 → Deck更新
  ├─ 削除 → Deck.removeCard
  └─ バトルスタート → GameEngine初期化 → GameBoard表示
```

#### バトル画面
```
ユーザー入力 (プレイヤーターン)
  ├─ ドラッグ&ドロップ (場へ) → GameEngine.playCharacterCard
  ├─ ドラッグ&ドロップ (マナ) → GameEngine.addToManaCharge
  ├─ クリック (攻撃) → GameEngine.attackWithCharacter
  └─ ターン終了 → GameEngine.endTurn → CPU実行 → 画面更新
```

### CPU AI の実装

現在の実装は簡易版：

```javascript
executeCPUTurn() {
  // 1. 手札を消費コスト順に並べて実行
  while (playableCards.length > 0) {
    playCard(cheapestCard)
  }
  
  // 2. 敵クリーチャーを優先的に攻撃
  creatures.forEach(creature => {
    if (enemyCreatures.length > 0) {
      attack(creature, enemyCreatures[0])
    } else {
      attack(creature, enemy) // 直接攻撃
    }
  })
}
```

### パフォーマンス最適化

現在の最適化：
- DOM の再構築は最小限（render()メソッドで全体再描画）
- イベントリスナーはセットアップ時に一括登録
- 画像の遅延読み込みはなし（小規模なため）

将来の改善案：
- 差分更新の導入（Virtual DOM など）
- canvas によるカード描画
- Web Worker での CPU AI 処理

### メモリ管理

- ゲーム終了時にエンジン参照を破棄
- モーダルは使用後に DOM から削除
- localStorage への保存で永続性を確保

### ブラウザ互換性

テスト環境：
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

必須機能：
- ES6 クラス構文
- Promise (使用していない)
- localStorage API
- Drag and Drop API
- HTML5 Canvas 不使用

### 既知の制限

1. **CPU AI が単純**: 複雑な戦略を実行しない
2. **マルチプレイ未対応**: ローカル対戦のみ
3. **ネットワーク機能なし**: ブラウザローカルのみ
4. **モバイル最適化不足**: タッチ対応未実装
5. **効果の一部未実装**: 複雑な効果は簡略化

### 拡張ポイント

#### 1. 新しい効果の追加
```javascript
// js/data/magicEffects.js に追加
NEW_EFFECT: {
  id: 'NEW_EFFECT',
  name: '新しい効果名',
  a: 0.5,
  c: 0.2
}

// js/game/GameEngine.js の applyMagicEffect に処理追加
case 'NEW_EFFECT':
  // 処理実装
  break;
```

#### 2. CPU AI の改善
```javascript
// js/game/GameEngine.js の executeCPUTurn を拡張
// - ミニマックス法
// - モンテカルロ探索
// - ニューラルネットワーク
```

#### 3. UI の拡張
```javascript
// js/components/ に新規コンポーネント追加
// - デッキ統計画面
// - ゲーム履歴表示
// - リプレイ機能
```

#### 4. サーバー連携
```javascript
// ネットワーク対戦の実装
// - WebSocket サーバーの追加
// - マッチメイキング
// - ランキング機能
```

### デバッグ方法

コンソールでゲーム状態確認：
```javascript
// ゲームエンジン参照 (app.gameEngine)
app.gameEngine.getGameState()

// プレイヤー情報
app.gameEngine.player.getInfo()
app.gameEngine.cpu.getInfo()

// 手札確認
app.gameEngine.player.getHand()

// 場のカード
app.gameEngine.player.getField()

// デッキ情報
app.deckBuilder.deck.getInfo()
```

### テスト方法

1. **デッキビルダーテスト**
   - 40枚ちょうどのデッキ作成
   - 各カードタイプの作成
   - 編集・削除・複製機能

2. **ゲームロジックテスト**
   - 各ターンフェーズの実行
   - マナ計算の正確性
   - ダメージ計算

3. **UI テスト**
   - ドラッグ&ドロップ動作
   - モーダル表示・非表示
   - ツールチップ表示

4. **CPU AI テスト**
   - CPU の行動が適切か
   - 複数ターンの戦闘
   - 終了条件の検出
