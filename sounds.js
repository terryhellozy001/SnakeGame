// 音效管理器
class SoundManager {
    constructor() {
        this.sounds = {};
        this.enabled = true;
        this.initSounds();
    }
    
    // 初始化音效
    initSounds() {
        try {
            // 创建吃食物音效
            this.sounds.eat = new Audio();
            this.sounds.eat.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAA';
            
            // 创建特殊食物音效
            this.sounds.specialEat = new Audio();
            this.sounds.specialEat.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAA';
            
            // 创建碰撞音效
            this.sounds.collision = new Audio();
            this.sounds.collision.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAA';
            
            // 创建按钮音效
            this.sounds.button = new Audio();
            this.sounds.button.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAA';
        } catch (e) {
            console.log('Audio not supported');
        }
    }
    
    // 播放音效
    play(soundName) {
        if (!this.enabled) return;
        
        const sound = this.sounds[soundName];
        if (sound) {
            try {
                sound.currentTime = 0;
                sound.play().catch(e => console.log('Sound play failed:', e));
            } catch (e) {
                console.log('Sound play error:', e);
            }
        }
    }
    
    // 切换音效开关
    toggle() {
        this.enabled = !this.enabled;
    }
}

// 创建全局音效管理器实例
const soundManager = new SoundManager();