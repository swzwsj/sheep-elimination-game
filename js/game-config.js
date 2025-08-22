// 游戏配置 - 调整关卡难度
// 改进的关卡难度曲线，更加平滑
const GAME_CONFIG = {
    levels: [
        { cards: 12, types: 4, layers: 2 },  // 第一关：简化
        { cards: 30, types: 6, layers: 3 },  // 第二关：适中增加难度
        { cards: 48, types: 8, layers: 4 },  // 第三关：继续增加难度
        { cards: 72, types: 10, layers: 5 }  // 第四关：高难度
    ],
    holderSize: 7,  // 放置区大小
    baseScore: 10,  // 基础分数
    comboBonus: 5,  // 连击奖励
    overlapThreshold: 50  // 卡片覆盖阈值百分比
};

// 卡片图案 (使用Font Awesome图标)
const cardTypes = [
    { icon: 'fa-sheep', color: 'text-pink-500' },
    { icon: 'fa-paw', color: 'text-amber-500' },
    { icon: 'fa-apple', color: 'text-red-500' },
    { icon: 'fa-carrot', color: 'text-orange-500' },
    { icon: 'fa-leaf', color: 'text-green-500' },
    { icon: 'fa-snowflake-o', color: 'text-blue-300' },
    { icon: 'fa-star', color: 'text-yellow-400' },
    { icon: 'fa-heart', color: 'text-red-400' },
    { icon: 'fa-diamond', color: 'text-purple-400' },
    { icon: 'fa-bell', color: 'text-indigo-400' },
    { icon: 'fa-coffee', color: 'text-amber-700' },
    { icon: 'fa-tree', color: 'text-emerald-600' }
];

// 导出配置
export { GAME_CONFIG, cardTypes };