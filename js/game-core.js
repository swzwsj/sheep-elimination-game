import { GAME_CONFIG, cardTypes } from './game-config.js';

// 游戏状态
const gameState = {
    level: 0,
    score: 0,
    time: 0,
    timer: null,
    cards: [],
    holderCards: [], // 存储放置区的卡片数据，按顺序排列
    remainingCards: 0,
    isPlaying: false,
    comboCount: 0,
    props: {
        shuffle: 3,
        remove: 2,
        hint: 1
    },
    // 性能优化：DOM元素缓存
    elements: {
        gameBoard: null,
        holder: null,
        holderSlots: [],
        scoreDisplay: null,
        timeDisplay: null,
        remainingDisplay: null,
        levelDisplay: null,
        startMessage: null,
        boardStartMessage: null, // 新添加的游戏区域内的开始信息
        resultModal: null,
        resultTitle: null,
        resultMessage: null,
        modalRestartBtn: null,
        modalNextLevelBtn: null,
        shuffleBtn: null,
        removeBtn: null,
        hintBtn: null,
        restartBtn: null
    },
    // 性能优化：卡片池管理
    cardPool: [],
    currentCardId: 0
};

// 初始化DOM元素引用
function initDOM() {
    gameState.elements = {
        gameBoard: document.getElementById('gameBoard'),
        holder: document.getElementById('holder'),
        holderSlots: document.querySelectorAll('.holder-slot'),
        scoreDisplay: document.getElementById('score'),
        timeDisplay: document.getElementById('time'),
        remainingDisplay: document.getElementById('remaining'),
        levelDisplay: document.getElementById('level'),
        startMessage: document.getElementById('startMessage'),
        boardStartMessage: document.getElementById('boardStartMessage'), // 新添加的游戏区域内的开始信息
        resultModal: document.getElementById('resultModal'),
        resultTitle: document.getElementById('resultTitle'),
        resultMessage: document.getElementById('resultMessage'),
        modalRestartBtn: document.getElementById('modalRestartBtn'),
        modalNextLevelBtn: document.getElementById('modalNextLevelBtn'),
        shuffleBtn: document.getElementById('shuffleBtn'),
        removeBtn: document.getElementById('removeBtn'),
        hintBtn: document.getElementById('hintBtn'),
        restartBtn: document.getElementById('restartBtn')
    };
}

// 初始化游戏
function initGame() {
    console.log('初始化游戏...');
    
    // 初始化DOM元素引用
    initDOM();
    
    // 重置游戏状态
    gameState.cards = [];
    gameState.holderCards = []; // 清空放置区卡片
    gameState.score = 0;
    gameState.time = 0;
    gameState.comboCount = 0;
    gameState.currentCardId = 0;
    
    // 将startGame函数暴露到window对象上，使其可被内联onclick调用
    window.startGame = startGame;
    
    // 将游戏板中的卡片元素添加回卡片池（优化：复用DOM元素）
    if (gameState.elements.gameBoard) {
        const cards = gameState.elements.gameBoard.querySelectorAll('.absolute');
        cards.forEach(card => {
            gameState.cardPool.push(card);
        });
        gameState.elements.gameBoard.innerHTML = '';
    }
    
    clearHolder();
    
    // 更新显示
    updateScore();
    updateTime();
    updateRemaining();
    updateLevel();
    updatePropsDisplay();
    
    // 显示开始信息
    if (gameState.elements.startMessage) {
        gameState.elements.startMessage.style.display = 'flex';
    }
    if (gameState.elements.boardStartMessage) {
        gameState.elements.boardStartMessage.style.display = 'flex';
    }
    
    // 停止计时器
    if (gameState.timer) {
        clearInterval(gameState.timer);
        gameState.timer = null;
    }
    
    gameState.isPlaying = false;
    
    // 初始化事件监听
    initEvents();
}

// 初始化事件监听
function initEvents() {
    // 添加调试信息
    console.log('initEvents called');
    console.log('startMessage element:', gameState.elements.startMessage);
    
    if (gameState.elements.startMessage) {
        gameState.elements.startMessage.addEventListener('click', function() {
            console.log('startMessage clicked');
            startGame();
        });
    } else {
        console.error('startMessage element not found');
    }
    
    gameState.elements.restartBtn.addEventListener('click', () => {
        initGame();
        startGame();
    });
    gameState.elements.modalRestartBtn.addEventListener('click', () => {
        gameState.elements.resultModal.classList.add('hidden');
        initGame();
        startGame();
    });
    gameState.elements.modalNextLevelBtn.addEventListener('click', nextLevel);
    gameState.elements.shuffleBtn.addEventListener('click', useShuffle);
    gameState.elements.removeBtn.addEventListener('click', useRemove);
    gameState.elements.hintBtn.addEventListener('click', useHint);
    
    // 使用事件委托替代内联onclick
    gameState.elements.holder.addEventListener('click', (e) => {
        if (e.target.closest('.remove-btn')) {
            const index = parseInt(e.target.closest('.remove-btn').dataset.index);
            removeFromHolder(index);
        }
    });
    
    // 窗口大小变化时重新布局卡片
    window.addEventListener('resize', () => {
        if (gameState.isPlaying) {
            layoutCards();
        }
    });
    
    // 添加移动端触摸支持
    initTouchEvents();
}

// 清空放置区
function clearHolder() {
    gameState.elements.holderSlots.forEach(slot => {
        slot.innerHTML = '';
        slot.classList.remove('filled');
    });
}

// 开始游戏
function startGame() {
    console.log('startGame function called');
    
    // 多重保险隐藏startMessage元素
    try {
        // 隐藏主开始信息
        const startMessageDirect = document.getElementById('startMessage');
        if (startMessageDirect) {
            console.log('Directly accessing startMessage element');
            
            // 立即隐藏
            startMessageDirect.style.display = 'none';
            startMessageDirect.style.visibility = 'hidden';
            startMessageDirect.style.opacity = '0';
            startMessageDirect.style.pointerEvents = 'none';
            startMessageDirect.classList.add('hidden');
            
            // 设置内联CSS文本确保优先级
            startMessageDirect.style.cssText += 'display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; z-index: -1 !important;';
            
            // 延迟执行的隐藏代码（确保在事件循环的不同阶段都尝试隐藏）
            setTimeout(() => {
                startMessageDirect.style.display = 'none';
                startMessageDirect.classList.add('hidden');
                console.log('Delayed hide executed for main start message');
            }, 0);
        }
        
        // 隐藏游戏区域内的开始信息
        const boardStartMessageDirect = document.getElementById('boardStartMessage');
        if (boardStartMessageDirect) {
            console.log('Directly accessing boardStartMessage element');
            
            // 立即隐藏
            boardStartMessageDirect.style.display = 'none';
            boardStartMessageDirect.style.visibility = 'hidden';
            boardStartMessageDirect.style.opacity = '0';
            boardStartMessageDirect.style.pointerEvents = 'none';
            boardStartMessageDirect.classList.add('hidden');
            
            // 设置内联CSS文本确保优先级
            boardStartMessageDirect.style.cssText += 'display: none !important; visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; z-index: -1 !important;';
            
            // 延迟执行的隐藏代码
            setTimeout(() => {
                boardStartMessageDirect.style.display = 'none';
                boardStartMessageDirect.classList.add('hidden');
                console.log('Delayed hide executed for board start message');
            }, 0);
        }
        
        // 使用gameState中的引用再次隐藏
        if (gameState.elements) {
            if (gameState.elements.startMessage) {
                console.log('Using gameState reference to hide startMessage');
                gameState.elements.startMessage.style.display = 'none';
                gameState.elements.startMessage.classList.add('hidden');
            }
            if (gameState.elements.boardStartMessage) {
                console.log('Using gameState reference to hide boardStartMessage');
                gameState.elements.boardStartMessage.style.display = 'none';
                gameState.elements.boardStartMessage.classList.add('hidden');
            }
        }
        
    } catch (error) {
        console.error('Error hiding start message elements:', error);
    }
    
    // 生成卡片
    generateCards();
    
    // 开始计时
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    gameState.timer = setInterval(() => {
        gameState.time++;
        updateTime();
    }, 1000);
    
    gameState.isPlaying = true;
}

// 生成卡片 - 确保没有白板卡片，且数量为3的倍数
function generateCards() {
    console.log('%c===== 开始生成卡片 =====', 'font-size: 16px; color: #8B5CF6; font-weight: bold');
    
    const levelConfig = GAME_CONFIG.levels[gameState.level];
    console.log(`当前关卡配置: 卡片总数=${levelConfig.cards}, 类型数量=${levelConfig.types}, 层级数量=${levelConfig.layers}`);
    
    const cards = [];
    
    // 随机选择卡片类型
    const selectedTypes = [...Array(cardTypes.length).keys()]
        .sort(() => Math.random() - 0.5)
        .slice(0, levelConfig.types);
    console.log(`选定的卡片类型索引:`, selectedTypes);
    
    // 生成卡片数据 - 确保每种卡片都是3的倍数，避免无法消除
    const typeCounts = {};
    
    // 初始化每种类型的计数
    selectedTypes.forEach(typeIndex => {
        typeCounts[typeIndex] = 0;
    });
    
    // 确保总卡片数是3的倍数
    let totalCards = Math.floor(levelConfig.cards / 3) * 3;
    console.log(`配置的卡片数: ${levelConfig.cards}, 调整后的卡片数(3的倍数): ${totalCards}`);
    
    // 额外安全检查：确保totalCards是3的倍数
    if (totalCards % 3 !== 0) {
        console.warn(`发现异常：调整后的卡片数 ${totalCards} 仍不是3的倍数！进行二次调整...`);
        totalCards = Math.round(totalCards / 3) * 3;
        console.log(`二次调整后的卡片数: ${totalCards}`);
    }
    
    // 重新设计卡片分配逻辑，确保每种类型的卡片数量都是3的倍数
    // 1. 计算基础数量（确保是3的倍数）
    let basePerType = Math.floor(totalCards / levelConfig.types / 3) * 3;
    console.log(`每种类型的基础数量: ${basePerType}`);
    
    // 2. 计算还需要分配的卡片数
    let remainingCards = totalCards - (basePerType * levelConfig.types);
    console.log(`计算剩余卡片数: ${remainingCards}`);
    
    // 3. 确保remainingCards也是3的倍数
    remainingCards = Math.floor(remainingCards / 3) * 3;
    console.log(`调整后的剩余卡片数(3的倍数): ${remainingCards}`);
    
    // 4. 分配基础数量
    selectedTypes.forEach(typeIndex => {
        typeCounts[typeIndex] = basePerType;
    });
    console.log(`分配基础数量后各类型卡片数:`, typeCounts);
    
    // 5. 分配剩余的卡片（每次加3张）
    let typeIndex = 0;
    while (remainingCards > 0) {
        typeCounts[selectedTypes[typeIndex]] += 3;
        remainingCards -= 3;
        console.log(`分配3张卡片给类型${selectedTypes[typeIndex]}，剩余待分配: ${remainingCards}`);
        typeIndex = (typeIndex + 1) % selectedTypes.length;
    }
    
    // 6. 最终验证 - 确保每种类型和总数都是3的倍数
    let finalTotalCards = 0;
    let isAllMultiples = true;
    selectedTypes.forEach(typeIndex => {
        finalTotalCards += typeCounts[typeIndex];
        if (typeCounts[typeIndex] % 3 !== 0) {
            console.error(`%c严重错误：类型 ${typeIndex} 的卡片数量 ${typeCounts[typeIndex]} 不是3的倍数！`, 'color: red; font-weight: bold');
            isAllMultiples = false;
            // 强制修正：将数量设置为最接近的3的倍数
            const originalCount = typeCounts[typeIndex];
            typeCounts[typeIndex] = Math.round(typeCounts[typeIndex] / 3) * 3;
            console.log(`已修正：类型${typeIndex}从${originalCount}调整为${typeCounts[typeIndex]}`);
        }
    });
    
    // 最终确认总数也是3的倍数
    if (finalTotalCards % 3 !== 0) {
        console.error(`%c严重错误：卡片总数 ${finalTotalCards} 不是3的倍数！`, 'color: red; font-weight: bold');
        // 强制修正：调整最后一个类型的卡片数量
        const lastTypeIndex = selectedTypes[selectedTypes.length - 1];
        const adjustment = (3 - (finalTotalCards % 3)) % 3;
        console.log(`需要调整的数量: ${adjustment}`);
        typeCounts[lastTypeIndex] += adjustment;
        finalTotalCards = Object.values(typeCounts).reduce((sum, count) => sum + count, 0);
        console.log(`已修正：最后一个类型${lastTypeIndex}增加${adjustment}张，总数变为${finalTotalCards}`);
    }
    
    // 再次验证总数
    if (finalTotalCards % 3 !== 0) {
        console.error(`%c极端错误：卡片总数 ${finalTotalCards} 仍然不是3的倍数！`, 'color: red; font-weight: bold; background-color: yellow');
        // 终极修正：直接设置为最接近的3的倍数
        const originalTotal = finalTotalCards;
        finalTotalCards = Math.round(finalTotalCards / 3) * 3;
        console.log(`终极修正：总数从${originalTotal}调整为${finalTotalCards}`);
        // 相应调整最后一个类型的数量
        const lastTypeIndex = selectedTypes[selectedTypes.length - 1];
        const totalDiff = finalTotalCards - originalTotal;
        typeCounts[lastTypeIndex] += totalDiff;
    }
    
    console.log(`%c最终生成卡片总数: ${finalTotalCards}, 是否为3的倍数: ${finalTotalCards % 3 === 0}`, 'font-size: 14px; color: #10B981; font-weight: bold');
    console.log(`%c每种类型的卡片数量:`, 'font-size: 14px; color: #10B981; font-weight: bold');
    
    // 详细打印每种类型的数量及是否为3的倍数
    selectedTypes.forEach(typeIndex => {
        const type = cardTypes[typeIndex];
        const count = typeCounts[typeIndex];
        const isMultiple = count % 3 === 0;
        const statusText = isMultiple ? '✓ 是3的倍数' : '✗ 不是3的倍数';
        const statusColor = isMultiple ? 'color: #10B981' : 'color: #EF4444';
        console.log(`%c类型 ${typeIndex} (${type.icon} ${type.name}): ${count} 张 - ${statusText}`, statusColor);
    });
    
    console.log('%c===== 卡片生成完成 =====', 'font-size: 16px; color: #8B5CF6; font-weight: bold');
    
    // 创建卡片
    selectedTypes.forEach(typeIndex => {
        const type = cardTypes[typeIndex];
        for (let i = 0; i < typeCounts[typeIndex]; i++) {
            // 随机分配层级 (0为最底层)
            const layer = Math.floor(Math.random() * levelConfig.layers);
            
            cards.push({
                id: `card-${gameState.currentCardId}`,
                typeIndex,
                icon: type.icon,
                color: type.color,
                isVisible: true,
                layer,
                position: {
                    x: 0,
                    y: 0,
                    z: 0
                }
            });
            gameState.currentCardId++;
        }
    });
    
    gameState.cards = cards;
    gameState.remainingCards = cards.length;
    updateRemaining();
    
    // 布局卡片
    layoutCards();
}

// 布局卡片 (确保铺满整个画布)
function layoutCards() {
    const boardWidth = gameState.elements.gameBoard.clientWidth;
    const boardHeight = gameState.elements.gameBoard.clientHeight;
    // 缩小卡片框，设置为50px
    const cardSize = Math.min(50, boardWidth / 15, boardHeight / 10); 
    const levelConfig = GAME_CONFIG.levels[gameState.level];
    
    // 清空游戏板
    gameState.elements.gameBoard.innerHTML = '';
    
    // 计算网格布局 - 确保铺满整个画布
    const totalCards = gameState.cards.length;
    const cols = Math.ceil(Math.sqrt(totalCards)) + 1;
    const rows = Math.ceil(totalCards / cols) + 1;
    
    // 计算间距，确保卡片分布在整个区域
    const xSpacing = (boardWidth - cardSize) / (cols - 1 || 1);
    const ySpacing = (boardHeight - cardSize) / (rows - 1 || 1);
    
    // 性能优化：使用DocumentFragment减少DOM操作
    const fragment = document.createDocumentFragment();
    
    // 按层级分组
    const cardsByLayer = {};
    gameState.cards.forEach(card => {
        if (!cardsByLayer[card.layer]) {
            cardsByLayer[card.layer] = [];
        }
        cardsByLayer[card.layer].push(card);
    });
    
    // 为每个层级布局卡片
    Object.keys(cardsByLayer).forEach(layer => {
        const layerCards = cardsByLayer[layer];
        
        layerCards.forEach((card, index) => {
            // 基础网格位置 - 均匀分布在整个画布
            const baseCol = index % cols;
            const baseRow = Math.floor(index / cols);
            
            // 根据层级添加偏移，创造堆叠感
            const layerOffset = parseInt(layer) * 10;
            // 确保卡片分布在整个画布，而不仅仅是上半部分
            const x = xSpacing * baseCol + (Math.random() - 0.5) * xSpacing * 0.8 + 
                     (Math.random() - 0.5) * layerOffset;
            const y = ySpacing * baseRow + (Math.random() - 0.5) * ySpacing * 0.8 + 
                     (Math.random() - 0.5) * layerOffset;
            
            // 限制在游戏区域内
            card.position = {
                x: Math.max(0, Math.min(boardWidth - cardSize, x)),
                y: Math.max(0, Math.min(boardHeight - cardSize, y)),
                z: parseInt(layer) * 100 + index // 确保高层级在视觉上显示在上方
            };
            
            // 获取或创建卡片元素（使用卡片池进行性能优化）
            const cardElement = createOrReuseCardElement(card, cardSize);
            
            fragment.appendChild(cardElement);
        });
    });
    
    // 一次性添加所有卡片到DOM
    gameState.elements.gameBoard.appendChild(fragment);
    
    // 更新卡片覆盖状态
    updateCardCoverage();
}

// 性能优化：创建或复用卡片元素
function createOrReuseCardElement(card, cardSize) {
    // 检查卡片池中是否有可用的卡片元素
    let cardElement = gameState.cardPool.pop();
    
    if (!cardElement) {
        // 创建新的卡片元素
        cardElement = document.createElement('div');
    }
    
    // 为每个卡片元素设置id属性和点击事件处理
    cardElement.id = card.id;
    
    // 移除所有现有的点击事件监听器（防止重复绑定）
    const newElement = cardElement.cloneNode(true);
    cardElement.parentNode?.replaceChild(newElement, cardElement);
    cardElement = newElement;
    
    // 重新添加点击事件
    cardElement.addEventListener('click', function() {
        const cardId = this.id;
        selectCard(cardId);
    });
    
    // 重置和更新卡片元素属性
    cardElement.className = `absolute w-[${cardSize}px] h-[${cardSize}px] rounded-lg bg-white card-shadow card-hover flex items-center justify-center cursor-pointer 卡片出现`;
    cardElement.style.left = `${card.position.x}px`;
    cardElement.style.top = `${card.position.y}px`;
    cardElement.style.zIndex = card.position.z;
    cardElement.style.visibility = 'visible';
    
    // 更新卡片内容
    cardElement.innerHTML = `<i class="fa ${card.icon} text-3xl ${card.color}"></i>`;
    
    return cardElement;
}

// 更新卡片覆盖状态 - 改进的算法，使用重叠百分比判断
function updateCardCoverage() {
    // 性能优化：缓存卡片大小
    const cardSize = gameState.cards.length > 0 ? 
                     parseInt(getComputedStyle(document.getElementById(gameState.cards[0].id)).width) : 0;
    
    if (cardSize === 0) return;
    
    // 性能优化：预处理卡片位置信息，减少重复计算
    const cardPositions = [];
    gameState.cards.forEach(card => {
        cardPositions.push({
            id: card.id,
            x: card.position.x,
            y: card.position.y,
            layer: card.layer,
            isVisible: card.isVisible
        });
    });
    
    gameState.cards.forEach(card => {
        const cardElement = document.getElementById(card.id);
        if (!cardElement || !card.isVisible) return;
        
        // 默认假设卡片未被覆盖
        let isCovered = false;
        
        // 检查是否有更高层级的卡片覆盖当前卡片
        for (let i = 0; i < cardPositions.length; i++) {
            const otherCard = cardPositions[i];
            if (otherCard.id === card.id || !otherCard.isVisible || otherCard.layer <= card.layer) {
                continue;
            }
            
            // 更精确的覆盖检测 - 检查重叠面积是否超过一定比例
            const overlapPercentage = calculateOverlapPercentage(
                card.position.x, card.position.y, cardSize, cardSize,
                otherCard.x, otherCard.y, cardSize, cardSize
            );
            
            // 只有当重叠面积超过阈值时才视为被覆盖
            if (overlapPercentage > GAME_CONFIG.overlapThreshold) {
                isCovered = true;
                break; // 一旦发现被覆盖，就可以停止检查
            }
        }
        
        // 更新卡片状态和样式
        card.isCovered = isCovered;
        if (isCovered) {
            cardElement.classList.add('card-covered');
        } else {
            cardElement.classList.remove('card-covered');
        }
    });
}

// 计算重叠面积百分比的辅助函数
function calculateOverlapPercentage(x1, y1, w1, h1, x2, y2, w2, h2) {
    // 计算重叠区域
    const overlapX = Math.max(0, Math.min(x1 + w1, x2 + w2) - Math.max(x1, x2));
    const overlapY = Math.max(0, Math.min(y1 + h1, y2 + h2) - Math.max(y1, y2));
    const overlapArea = overlapX * overlapY;
    const cardArea = w1 * h1;
    
    // 返回重叠百分比
    return (overlapArea / cardArea) * 100;
}

// 选择卡片 - 按从左到右顺序添加到放置区
function selectCard(cardId) {
    if (!gameState.isPlaying) return;
    
    const card = gameState.cards.find(c => c.id === cardId && c.isVisible);
    if (!card || card.isCovered) return; // 被覆盖的卡片不能被选中
    
    // 检查放置区是否已满
    if (gameState.holderCards.length >= GAME_CONFIG.holderSize) {
        showMessage('放置区已满！', 'warning');
        return;
    }
    
    // 将卡片添加到放置区末尾（保证从左到右顺序）
    gameState.holderCards.push(card);
    card.isVisible = false;
    
    // 隐藏游戏板上的卡片
    const cardElement = document.getElementById(card.id);
    cardElement.style.visibility = 'hidden';
    
    // 更新放置区显示
    updateHolder();
    
    // 检查是否可以消除
    checkForMatch();
    
    // 检查是否有卡片因为当前卡片被移除而变为可见
    updateCardCoverage();
    
    // 检查游戏是否结束
    checkGameEnd();
}

// 更新放置区显示 - 固定7个格子，从左到右依次排列
function updateHolder() {
    // 先清空所有槽位内容，但保留格子
    gameState.elements.holderSlots.forEach(slot => {
        slot.innerHTML = '';
        slot.classList.remove('filled');
    });
    
    // 按顺序填充卡片到格子中
    gameState.holderCards.forEach((card, index) => {
        if (index < gameState.elements.holderSlots.length) {
            const slot = gameState.elements.holderSlots[index];
            // 创建卡片容器，用于应用消除动画
            const cardContainer = document.createElement('div');
            cardContainer.className = 'holder-card';
            cardContainer.innerHTML = `
                <i class="fa ${card.icon} text-2xl ${card.color}"></i>
                <button class="remove-btn absolute w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600 transition-colors -top-2 -right-2" 
                        data-index="${index}">×</button>
            `;
            
            slot.appendChild(cardContainer);
            slot.classList.add('filled');
        }
    });
}

// 从放置区移除卡片，并自动向左对齐
function removeFromHolder(index) {
    if (!gameState.isPlaying) return;
    
    // 移除指定索引的卡片
    const card = gameState.holderCards.splice(index, 1)[0];
    card.isVisible = true;
    
    // 显示游戏板上的卡片
    const cardElement = document.getElementById(card.id);
    cardElement.style.visibility = 'visible';
    
    // 更新放置区显示（会自动向左对齐）
    updateHolder();
    
    // 更新卡片覆盖状态
    updateCardCoverage();
}

// 检查是否有匹配的卡片
function checkForMatch() {
    // 按类型分组
    const groups = {};
    gameState.holderCards.forEach((card, index) => {
        if (!groups[card.typeIndex]) {
            groups[card.typeIndex] = [];
        }
        groups[card.typeIndex].push(index);
    });
    
    // 查找有3个相同的组
    for (const typeIndex in groups) {
        if (groups[typeIndex].length >= 3) {
            // 消除前3个
            const indicesToRemove = groups[typeIndex].slice(0, 3).sort((a, b) => b - a);
            
            // 添加消除动画到卡片内容，而不是整个格子
            indicesToRemove.forEach(index => {
                const slot = gameState.elements.holderSlots[index];
                if (slot) {
                    const cardContainer = slot.querySelector('.holder-card');
                    if (cardContainer) {
                        cardContainer.classList.add('消除动画');
                    }
                }
            });
            
            // 延迟后移除卡片数据（保留格子）
            setTimeout(() => {
                // 从后往前移除，避免索引混乱
                indicesToRemove.forEach(index => {
                    const card = gameState.holderCards.splice(index, 1)[0];
                    
                    // 从游戏中彻底移除
                    const cardIndex = gameState.cards.findIndex(c => c.id === card.id);
                    gameState.cards.splice(cardIndex, 1);
                    
                    // 性能优化：将卡片元素添加回卡片池
                    const cardElement = document.getElementById(card.id);
                    if (cardElement) {
                        // 从DOM中移除
                        cardElement.remove();
                        // 添加到卡片池
                        gameState.cardPool.push(cardElement);
                    }
                });
                
                // 更新分数
                gameState.comboCount++;
                const comboBonus = Math.min(3, gameState.comboCount - 1) * GAME_CONFIG.comboBonus;
                const points = GAME_CONFIG.baseScore + comboBonus;
                gameState.score += points;
                updateScore();
                
                // 显示加分动画
                showPointsAnimation(points, comboBonus > 0);
                
                // 更新剩余卡片数
                gameState.remainingCards = gameState.cards.length;
                updateRemaining();
                
                // 更新放置区显示（自动向左对齐，保留所有格子）
                updateHolder();
                
                // 检查游戏是否结束
                checkGameEnd();
            }, 500);
            
            return true;
        }
    }
    
    // 没有匹配，重置连击数
    gameState.comboCount = 0;
    return false;
}

// 显示加分动画
function showPointsAnimation(points, isCombo) {
    const pointsElement = document.createElement('div');
    pointsElement.className = `fixed top-1/4 left-1/2 transform -translate-x-1/2 text-xl font-bold text-accent opacity-0 transition-all duration-1000`;
    pointsElement.textContent = `+${points}${isCombo ? ' 连击!' : ''}`;
    
    document.body.appendChild(pointsElement);
    
    // 触发动画
    setTimeout(() => {
        pointsElement.classList.add('opacity-100', 'translate-y-[-20px]');
    }, 10);
    
    // 移除元素
    setTimeout(() => {
        pointsElement.classList.remove('opacity-100');
        pointsElement.classList.add('opacity-0');
        
        // 彻底移除
        setTimeout(() => {
            document.body.removeChild(pointsElement);
        }, 300);
    }, 1500);
}

// 检查游戏是否结束
function checkGameEnd() {
    // 检查是否所有卡片都被消除（胜利）
    if (gameState.cards.length === 0) {
        endGame(true);
        return;
    }
    
    // 检查放置区是否已满且无法消除（失败）
    if (gameState.holderCards.length >= GAME_CONFIG.holderSize) {
        if (!checkForMatch()) {
            endGame(false);
        }
    }
}

// 结束游戏
function endGame(isVictory) {
    gameState.isPlaying = false;
    clearInterval(gameState.timer);
    
    // 更新弹窗内容
    if (isVictory) {
        gameState.elements.resultTitle.textContent = '恭喜过关！';
        gameState.elements.resultTitle.className = 'text-3xl font-bold text-center mb-4 text-accent';
        gameState.elements.resultMessage.textContent = `得分: ${gameState.score} 分 | 用时: ${gameState.time} 秒`;
        
        // 如果不是最后一关，显示下一关按钮
        if (gameState.level < GAME_CONFIG.levels.length - 1) {
            gameState.elements.modalNextLevelBtn.classList.remove('hidden');
        } else {
            gameState.elements.modalNextLevelBtn.classList.add('hidden');
            gameState.elements.resultMessage.textContent += ' | 你已通关所有关卡！';
        }
    } else {
        gameState.elements.resultTitle.textContent = '游戏结束';
        gameState.elements.resultTitle.className = 'text-3xl font-bold text-center mb-4 text-red-500';
        gameState.elements.resultMessage.textContent = `最终得分: ${gameState.score} 分 | 用时: ${gameState.time} 秒`;
        gameState.elements.modalNextLevelBtn.classList.add('hidden');
    }
    
    // 显示弹窗
    gameState.elements.resultModal.classList.remove('hidden');
}

// 进入下一关
function nextLevel() {
    if (gameState.level < GAME_CONFIG.levels.length - 1) {
        gameState.level++;
        // 确保更新UI上的关卡数显示
        updateLevel();
        gameState.elements.resultModal.classList.add('hidden');
        startGame();
    }
}

// 使用道具：洗牌
function useShuffle() {
    if (!gameState.isPlaying || gameState.props.shuffle <= 0) return;
    
    gameState.props.shuffle--;
    updatePropsDisplay();
    
    // 重新布局卡片
    layoutCards();
    
    showMessage('已洗牌！', 'info');
}

// 使用道具：移除一个卡片
function useRemove() {
    if (!gameState.isPlaying || gameState.props.remove <= 0 || gameState.cards.length === 0) return;
    
    gameState.props.remove--;
    updatePropsDisplay();
    
    // 随机移除一个可见且未被覆盖的卡片
    const availableCards = gameState.cards.filter(c => c.isVisible && !c.isCovered);
    if (availableCards.length > 0) {
        const cardToRemove = availableCards[Math.floor(Math.random() * availableCards.length)];
        cardToRemove.isVisible = false;
        
        // 隐藏卡片
        const cardElement = document.getElementById(cardToRemove.id);
        cardElement.style.visibility = 'hidden';
        
        // 从游戏中彻底移除
        const cardIndex = gameState.cards.findIndex(c => c.id === cardToRemove.id);
        gameState.cards.splice(cardIndex, 1);
        
        // 更新剩余卡片数
        gameState.remainingCards = gameState.cards.length;
        updateRemaining();
        
        // 更新卡片覆盖状态
        updateCardCoverage();
        
        showMessage('已移除一张卡片！', 'info');
        
        // 检查游戏是否结束
        checkGameEnd();
    } else {
        showMessage('没有可移除的卡片！', 'warning');
    }
}

// 使用道具：提示
function useHint() {
    if (!gameState.isPlaying || gameState.props.hint <= 0 || gameState.cards.length === 0) return;
    
    gameState.props.hint--;
    updatePropsDisplay();
    
    // 查找可以匹配的卡片
    const visibleCards = gameState.cards.filter(c => c.isVisible && !c.isCovered);
    const groups = {};
    
    // 先检查放置区已有卡片
    gameState.holderCards.forEach(card => {
        if (!groups[card.typeIndex]) {
            groups[card.typeIndex] = 1;
        } else {
            groups[card.typeIndex]++;
        }
    });
    
    // 寻找可以组成3个的卡片
    for (const typeIndex in groups) {
        if (groups[typeIndex] === 2) {
            // 需要再找一个相同类型的可见卡片
            const hintCard = visibleCards.find(c => c.typeIndex.toString() === typeIndex);
            if (hintCard) {
                highlightHint(hintCard.id);
                return;
            }
        }
    }
    
    // 如果没有部分匹配，找任意有至少3个的类型
    const allGroups = {};
    [...gameState.holderCards, ...visibleCards].forEach(card => {
        if (!allGroups[card.typeIndex]) {
            allGroups[card.typeIndex] = 1;
        } else {
            allGroups[card.typeIndex]++;
        }
    });
    
    for (const typeIndex in allGroups) {
        if (allGroups[typeIndex] >= 3) {
            const hintCards = visibleCards.filter(c => c.typeIndex.toString() === typeIndex);
            if (hintCards.length > 0) {
                highlightHint(hintCards[0].id);
                return;
            }
        }
    }
    
    // 如果没有找到提示
    showMessage('没有找到可匹配的卡片', 'warning');
}

// 高亮提示卡片
function highlightHint(cardId) {
    const cardElement = document.getElementById(cardId);
    if (!cardElement) return;
    
    // 添加高亮动画
    cardElement.classList.add('ring-4', 'ring-yellow-400', 'animate-pulse');
    
    // 3秒后移除高亮
    setTimeout(() => {
        cardElement.classList.remove('ring-4', 'ring-yellow-400', 'animate-pulse');
    }, 3000);
}

// 显示消息提示
function showMessage(text, type = 'info') {
    const messageElement = document.createElement('div');
    const bgColors = {
        info: 'bg-blue-500',
        warning: 'bg-yellow-500',
        success: 'bg-green-500',
        error: 'bg-red-500'
    };
    
    messageElement.className = `fixed bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-full text-white shadow-lg ${bgColors[type]} opacity-0 transition-opacity duration-300`;
    messageElement.textContent = text;
    
    document.body.appendChild(messageElement);
    
    // 显示消息
    setTimeout(() => {
        messageElement.classList.remove('opacity-0');
        messageElement.classList.add('opacity-100');
    }, 10);
    
    // 3秒后隐藏
    setTimeout(() => {
        messageElement.classList.remove('opacity-100');
        messageElement.classList.add('opacity-0');
        
        // 彻底移除
        setTimeout(() => {
            document.body.removeChild(messageElement);
        }, 300);
    }, 3000);
}

// 更新分数显示
function updateScore() {
    gameState.elements.scoreDisplay.textContent = gameState.score;
}

// 更新时间显示
function updateTime() {
    gameState.elements.timeDisplay.textContent = gameState.time;
}

// 更新剩余卡片显示
function updateRemaining() {
    gameState.elements.remainingDisplay.textContent = gameState.remainingCards;
}

// 更新关卡显示
function updateLevel() {
    gameState.elements.levelDisplay.textContent = gameState.level + 1;
}

// 更新道具显示
function updatePropsDisplay() {
    gameState.elements.shuffleBtn.querySelector('span').textContent = gameState.props.shuffle;
    gameState.elements.removeBtn.querySelector('span').textContent = gameState.props.remove;
    gameState.elements.hintBtn.querySelector('span').textContent = gameState.props.hint;
    
    // 禁用没有的道具
    gameState.elements.shuffleBtn.disabled = gameState.props.shuffle <= 0;
    gameState.elements.removeBtn.disabled = gameState.props.remove <= 0;
    gameState.elements.hintBtn.disabled = gameState.props.hint <= 0;
    
    if (gameState.props.shuffle <= 0) {
        gameState.elements.shuffleBtn.classList.add('opacity-50', 'cursor-not-allowed');
    } else {
        gameState.elements.shuffleBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    
    if (gameState.props.remove <= 0) {
        gameState.elements.removeBtn.classList.add('opacity-50', 'cursor-not-allowed');
    } else {
        gameState.elements.removeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    
    if (gameState.props.hint <= 0) {
        gameState.elements.hintBtn.classList.add('opacity-50', 'cursor-not-allowed');
    } else {
        gameState.elements.hintBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
}

// 初始化移动端触摸支持
function initTouchEvents() {
    // 为游戏区域添加触摸事件
    gameState.elements.gameBoard.addEventListener('touchstart', (e) => {
        // 阻止默认行为以避免页面滚动
        e.preventDefault();
        
        // 获取触摸位置
        const touch = e.touches[0];
        const x = touch.clientX - gameState.elements.gameBoard.getBoundingClientRect().left;
        const y = touch.clientY - gameState.elements.gameBoard.getBoundingClientRect().top;
        
        // 查找触摸位置的卡片
        const cards = gameState.elements.gameBoard.querySelectorAll('.card-hover');
        for (let card of cards) {
            const rect = card.getBoundingClientRect();
            const cardX = touch.clientX - rect.left;
            const cardY = touch.clientY - rect.top;
            
            if (cardX >= 0 && cardX <= rect.width && cardY >= 0 && cardY <= rect.height) {
                selectCard(card.id);
                break;
            }
        }
    }, { passive: false });
}

// 暴露必要的函数到全局，供HTML加载后初始化使用
export { initGame };