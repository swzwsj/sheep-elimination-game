// 游戏工具函数模块
const gameUtils = {
    // 检查两个矩形是否重叠
    isOverlapping: function(x1, y1, w1, h1, x2, y2, w2, h2) {
        return (
            x1 < x2 + w2 &&
            x1 + w1 > x2 &&
            y1 < y2 + h2 &&
            y1 + h1 > y2
        );
    },
    
    // 计算重叠面积百分比
    calculateOverlapPercentage: function(x1, y1, w1, h1, x2, y2, w2, h2) {
        // 计算重叠区域
        const overlapX = Math.max(0, Math.min(x1 + w1, x2 + w2) - Math.max(x1, x2));
        const overlapY = Math.max(0, Math.min(y1 + h1, y2 + h2) - Math.max(y1, y2));
        const overlapArea = overlapX * overlapY;
        const cardArea = w1 * h1;
        
        // 返回重叠百分比
        return cardArea > 0 ? (overlapArea / cardArea) * 100 : 0;
    },
    
    // 生成唯一ID
    generateId: function(prefix = 'id') {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },
    
    // 防抖函数
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // 节流函数
    throttle: function(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // 随机打乱数组顺序（Fisher-Yates 洗牌算法）
    shuffleArray: function(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]]; // 交换元素
        }
        return newArray;
    },
    
    // 获取随机颜色
    getRandomColor: function() {
        const colors = [
            'text-pink-500', 'text-amber-500', 'text-red-500',
            'text-orange-500', 'text-green-500', 'text-blue-300',
            'text-yellow-400', 'text-red-400', 'text-purple-400',
            'text-indigo-400', 'text-amber-700', 'text-emerald-600'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    },
    
    // 格式化时间（秒转分:秒）
    formatTime: function(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    },
    
    // 深拷贝对象
    deepClone: function(obj) {
        if (obj === null || typeof obj !== 'object') {
            return obj;
        }
        
        if (obj instanceof Date) {
            return new Date(obj.getTime());
        }
        
        if (obj instanceof Array) {
            return obj.map(item => this.deepClone(item));
        }
        
        const clonedObj = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                clonedObj[key] = this.deepClone(obj[key]);
            }
        }
        
        return clonedObj;
    },
    
    // 检查元素是否在视窗内
    isInViewport: function(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    },
    
    // 计算两点之间的距离
    distance: function(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },
    
    // 限制数值在指定范围内
    clamp: function(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },
    
    // 在指定范围内生成随机整数
    randomInt: function(min, max) {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    // 检查数组中是否有重复元素
    hasDuplicates: function(array) {
        return new Set(array).size !== array.length;
    },
    
    // 获取数组中出现次数最多的元素
    getMostFrequent: function(array) {
        const frequency = {};
        let maxFreq = 0;
        let mostFrequent;
        
        array.forEach(item => {
            frequency[item] = (frequency[item] || 0) + 1;
            if (frequency[item] > maxFreq) {
                maxFreq = frequency[item];
                mostFrequent = item;
            }
        });
        
        return mostFrequent;
    },
    
    // 平滑滚动到指定元素
    scrollToElement: function(elementId, offset = 0) {
        const element = document.getElementById(elementId);
        if (element) {
            const yOffset = -offset;
            const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({
                top: y,
                behavior: 'smooth'
            });
        }
    },
    
    // 保存游戏状态到本地存储
    saveGameState: function(gameState) {
        try {
            localStorage.setItem('sheepGameState', JSON.stringify(gameState));
            return true;
        } catch (error) {
            console.error('保存游戏状态失败:', error);
            return false;
        }
    },
    
    // 从本地存储加载游戏状态
    loadGameState: function() {
        try {
            const saved = localStorage.getItem('sheepGameState');
            return saved ? JSON.parse(saved) : null;
        } catch (error) {
            console.error('加载游戏状态失败:', error);
            return null;
        }
    },
    
    // 清除本地存储的游戏状态
    clearGameState: function() {
        try {
            localStorage.removeItem('sheepGameState');
            return true;
        } catch (error) {
            console.error('清除游戏状态失败:', error);
            return false;
        }
    },
    
    // 检查浏览器是否支持触摸
    isTouchDevice: function() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
    },
    
    // 创建粒子效果
    createParticleEffect: function(x, y, count = 20, color = '#8B5CF6') {
        const particles = [];
        
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            const size = this.randomInt(2, 6);
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            
            particle.className = 'absolute rounded-full';
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.backgroundColor = color;
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.zIndex = '9999';
            particle.style.pointerEvents = 'none';
            
            document.body.appendChild(particle);
            
            particles.push({
                element: particle,
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: size,
                life: 1,
                decay: Math.random() * 0.05 + 0.01
            });
        }
        
        // 动画循环
        const animate = () => {
            let alive = false;
            
            particles.forEach(particle => {
                if (particle.life > 0) {
                    particle.x += particle.vx;
                    particle.y += particle.vy;
                    particle.vy += 0.1; // 重力
                    particle.life -= particle.decay;
                    
                    particle.element.style.left = `${particle.x}px`;
                    particle.element.style.top = `${particle.y}px`;
                    particle.element.style.opacity = particle.life;
                    particle.element.style.transform = `scale(${particle.life})`;
                    
                    alive = true;
                } else {
                    if (document.body.contains(particle.element)) {
                        document.body.removeChild(particle.element);
                    }
                }
            });
            
            if (alive) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
};

export default gameUtils;