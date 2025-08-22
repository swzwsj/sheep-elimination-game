import { GAME_CONFIG } from './game-config.js';

// UI相关功能模块
const gameUI = {
    // 显示模态框
    showModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            // 添加淡入动画
            setTimeout(() => {
                modal.querySelector('.modal-content').classList.add('opacity-100', 'scale-100');
                modal.querySelector('.modal-content').classList.remove('opacity-0', 'scale-95');
            }, 10);
        }
    },
    
    // 隐藏模态框
    hideModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            // 添加淡出动画
            modal.querySelector('.modal-content').classList.remove('opacity-100', 'scale-100');
            modal.querySelector('.modal-content').classList.add('opacity-0', 'scale-95');
            
            // 动画完成后隐藏
            setTimeout(() => {
                modal.classList.add('hidden');
            }, 300);
        }
    },
    
    // 显示消息提示
    showMessage: function(text, type = 'info') {
        // 避免重复消息堆积
        const existingMessages = document.querySelectorAll('.message-popup');
        existingMessages.forEach(msg => {
            if (msg.textContent === text) {
                // 如果已有相同消息，重新计时
                clearTimeout(msg.timeoutId);
                msg.timeoutId = setTimeout(() => this.hideMessage(msg), 3000);
                return;
            }
        });
        
        const messageElement = document.createElement('div');
        const bgColors = {
            info: 'bg-blue-500',
            warning: 'bg-yellow-500',
            success: 'bg-green-500',
            error: 'bg-red-500'
        };
        
        messageElement.className = `message-popup fixed bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-full text-white shadow-lg ${bgColors[type]} opacity-0 transition-all duration-300 z-50`;
        messageElement.textContent = text;
        
        document.body.appendChild(messageElement);
        
        // 显示消息并添加动画
        setTimeout(() => {
            messageElement.classList.remove('opacity-0');
            messageElement.classList.add('opacity-100', 'translate-y-0');
            messageElement.classList.remove('translate-y-4');
        }, 10);
        
        // 3秒后自动隐藏
        messageElement.timeoutId = setTimeout(() => {
            this.hideMessage(messageElement);
        }, 3000);
    },
    
    // 隐藏指定消息
    hideMessage: function(messageElement) {
        if (!messageElement) return;
        
        messageElement.classList.remove('opacity-100', 'translate-y-0');
        messageElement.classList.add('opacity-0', 'translate-y-4');
        
        // 动画完成后移除元素
        setTimeout(() => {
            if (document.body.contains(messageElement)) {
                document.body.removeChild(messageElement);
            }
        }, 300);
    },
    
    // 显示加分动画
    showPointsAnimation: function(points, isCombo) {
        const pointsElement = document.createElement('div');
        pointsElement.className = `fixed top-1/4 left-1/2 transform -translate-x-1/2 text-xl font-bold text-accent opacity-0 transition-all duration-1000 z-50`;
        pointsElement.textContent = `+${points}${isCombo ? ' 连击!' : ''}`;
        
        document.body.appendChild(pointsElement);
        
        // 触发动画
        setTimeout(() => {
            pointsElement.classList.add('opacity-100', 'translate-y-[-20px]');
        }, 10);
        
        // 动画结束后移除元素
        setTimeout(() => {
            pointsElement.classList.remove('opacity-100');
            pointsElement.classList.add('opacity-0');
            
            // 彻底移除
            setTimeout(() => {
                if (document.body.contains(pointsElement)) {
                    document.body.removeChild(pointsElement);
                }
            }, 300);
        }, 1500);
    },
    
    // 高亮提示卡片
    highlightHint: function(cardId, duration = 3000) {
        const cardElement = document.getElementById(cardId);
        if (!cardElement) return;
        
        // 添加高亮动画
        cardElement.classList.add('ring-4', 'ring-yellow-400', 'animate-pulse');
        
        // 保存当前z-index，确保高亮时在最上层
        const originalZIndex = cardElement.style.zIndex;
        cardElement.style.zIndex = '999';
        
        // 倒计时后移除高亮
        setTimeout(() => {
            cardElement.classList.remove('ring-4', 'ring-yellow-400', 'animate-pulse');
            cardElement.style.zIndex = originalZIndex;
        }, duration);
    },
    
    // 初始化模态框交互
    initModalInteractions: function() {
        // 点击模态框外部关闭模态框
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    const modalId = modal.id;
                    this.hideModal(modalId);
                }
            });
        });
        
        // 为所有关闭按钮添加事件监听
        const closeButtons = document.querySelectorAll('.modal-close-btn');
        closeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const modal = button.closest('.modal');
                if (modal) {
                    this.hideModal(modal.id);
                }
            });
        });
    },
    
    // 更新游戏进度条（如果有）
    updateProgressBar: function(progress) {
        const progressBar = document.getElementById('progressBar');
        if (progressBar) {
            progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        }
    },
    
    // 更新道具按钮状态
    updatePropButton: function(buttonId, count) {
        const button = document.getElementById(buttonId);
        if (!button) return;
        
        // 更新数量显示
        const countElement = button.querySelector('span');
        if (countElement) {
            countElement.textContent = count;
        }
        
        // 根据数量启用/禁用按钮
        if (count <= 0) {
            button.disabled = true;
            button.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
            button.disabled = false;
            button.classList.remove('opacity-50', 'cursor-not-allowed');
        }
    },
    
    // 显示加载动画
    showLoader: function() {
        let loader = document.getElementById('loader');
        if (!loader) {
            // 创建加载动画元素
            loader = document.createElement('div');
            loader.id = 'loader';
            loader.className = 'fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50 opacity-0 transition-opacity duration-300';
            loader.innerHTML = `
                <div class="loader-content p-6 bg-white rounded-lg shadow-xl">
                    <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent mx-auto"></div>
                    <p class="mt-4 text-center text-gray-700">加载中...</p>
                </div>
            `;
            document.body.appendChild(loader);
        }
        
        // 显示加载动画
        loader.style.display = 'flex';
        setTimeout(() => {
            loader.classList.add('opacity-100');
        }, 10);
    },
    
    // 隐藏加载动画
    hideLoader: function() {
        const loader = document.getElementById('loader');
        if (!loader) return;
        
        // 隐藏加载动画
        loader.classList.remove('opacity-100');
        setTimeout(() => {
            loader.style.display = 'none';
        }, 300);
    },
    
    // 应用主题
    applyTheme: function(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        // 可以根据主题进行其他UI调整
        if (theme === 'dark') {
            document.body.classList.add('bg-gray-900', 'text-white');
        } else {
            document.body.classList.remove('bg-gray-900', 'text-white');
        }
    },
    
    // 响应式调整
    handleResponsiveLayout: function() {
        // 处理游戏区域高度
        const updateGameBoardHeight = () => {
            const header = document.querySelector('header');
            const stats = document.getElementById('stats');
            const props = document.getElementById('props');
            const holder = document.getElementById('holder');
            const gameBoard = document.getElementById('gameBoard');
            
            if (header && stats && props && holder && gameBoard) {
                const totalHeight = window.innerHeight;
                const usedHeight = header.offsetHeight + stats.offsetHeight + 
                                   props.offsetHeight + holder.offsetHeight + 80; // 额外间距
                const availableHeight = Math.max(300, totalHeight - usedHeight);
                
                gameBoard.style.height = `${availableHeight}px`;
            }
        };
        
        // 初始调整
        updateGameBoardHeight();
        
        // 窗口大小变化时调整
        window.addEventListener('resize', updateGameBoardHeight);
        
        return updateGameBoardHeight; // 返回函数引用，方便外部手动调用
    }
};

export default gameUI;