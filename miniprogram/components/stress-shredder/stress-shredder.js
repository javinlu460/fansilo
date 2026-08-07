// components/stress-shredder/stress-shredder.js
const { getHealingWisdom } = require('../../services/geminiService');
const api = require('../../services/apiService');

// 情绪配置
const EMOTION_CONFIG = {
  anxiety: { 
    colors: ['#60A5FA', '#3B82F6', '#2563EB', '#93C5FD'], 
    label: '焦虑', 
    icon: '😰',
    bg: 'bg-blue',
    gravity: 0.25,
    instruction: '长按 · 积攒压力直至释放'
  },
  anger: { 
    colors: ['#EF4444', '#DC2626', '#B91C1C', '#FCA5A5'], 
    label: '愤怒', 
    icon: '😡',
    bg: 'bg-red',
    gravity: 0.35,
    instruction: '连击 · 疯狂点击直到粉碎'
  },
  sadness: { 
    colors: ['#9CA3AF', '#6B7280', '#4B5563', '#D1D5DB'], 
    label: '低落', 
    icon: '😔',
    bg: 'bg-gray',
    gravity: 0.08,
    instruction: '轻触 · 让烦恼随风飘落'
  }
};

Component({
  properties: {},
  data: {
    input: '',
    selectedEmotion: 'anger',
    isReady: false,
    isLoadingAi: false,
    shake: false,
    history: [],
    hp: 100,
    cracks: [],
    isCharging: false,
    chargeProgress: 0,
    particles: [],
    boxStyle: '',
    bgClass: 'bg-red',
    pressed: false,
    showRipple: false,
    rippleStyle: '',
    showFlash: false,
    canSubmit: false,
    isFloating: false,
    emotionList: Object.keys(EMOTION_CONFIG).map(key => ({
      type: key,
      ...EMOTION_CONFIG[key]
    })),
    currentInstruction: '',
    canvasContext: null,
    canvasWidth: 0,
    canvasHeight: 0,
    animationId: 0,
    chargeStartTime: 0,
    chargeTimer: 0
  },
  
  lifetimes: {
    attached() {
      this.initCanvas();
      this.setData({
        currentInstruction: EMOTION_CONFIG[this.data.selectedEmotion].instruction
      });
    },
    detached() {
      if (this.data.animationId) {
        clearTimeout(this.data.animationId);
      }
      if (this.data.chargeTimer) {
        clearTimeout(this.data.chargeTimer);
      }
    }
  },

  methods: {
    initCanvas() {
      const query = this.createSelectorQuery();
      query.select('.canvas-container').boundingClientRect((rect) => {
        if (rect) {
          const ctx = wx.createCanvasContext('particleCanvas', this);
          const systemInfo = wx.getSystemInfoSync();
          const dpr = systemInfo.pixelRatio || 1;
          const width = rect.width;
          const height = rect.height;
          
          this.setData({
            canvasContext: ctx,
            canvasWidth: width,
            canvasHeight: height
          });
          
          // 延迟启动动画，确保 Canvas 已初始化
          setTimeout(() => {
            this.startAnimation();
          }, 100);
        }
      }).exec();
    },

    startAnimation() {
      const animate = () => {
        this.updateParticles();
        // 小程序中使用 setTimeout 模拟 requestAnimationFrame
        const timer = setTimeout(() => {
          animate();
        }, 16); // 约 60fps
        this.setData({ animationId: timer });
      };
      animate();
    },

    updateParticles() {
      const ctx = this.data.canvasContext;
      if (!ctx) return;
            
      const canvasWidth = this.data.canvasWidth;
      const canvasHeight = this.data.canvasHeight;
      // 超级重力感，确保 3 秒内全部落下
      const gravity = EMOTION_CONFIG[this.data.selectedEmotion].gravity * 10.0;
                  
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
              
      const particles = this.data.particles;
      const updatedParticles = [];
              
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
                    
        if (p.effectLife && p.effectLife > 0) {
          p.effectLife -= 0.2; // 缩放效果极速消失
          if (p.effectLife < 0) p.effectLife = 0;
        }
    
        if (!p.isStatic) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += gravity;
          p.vx *= 0.97; // 进一步降低阻力
              
          if (p.y >= canvasHeight - p.size) {
            p.y = canvasHeight - p.size;
            p.vy *= -0.1; // 几乎不弹跳，瞬间着陆
            p.vx *= 0.4;  
                    
            if (Math.abs(p.vy) < 1.0 && Math.abs(p.vx) < 1.0) {
              p.isStatic = true;
              p.life = 1.0; 
            }
          }
              
          if (p.x <= 0 || p.x >= canvasWidth) {
            p.vx *= -0.4;
            p.x = p.x <= 0 ? 0 : canvasWidth;
          }
        } else {
          // 精确时序：5秒完全消失
          // 1.0 / (5.0s * 60fps) = 0.00333
          p.life -= 0.00333;
        }
    
        if (p.life <= 0) continue;
    
        ctx.beginPath();
        const scale = p.effectLife ? 1 + p.effectLife * 0.5 : 1;
            
        // 3秒开始渐隐 (life=0.4)，5秒彻底消失 (life=0)
        if (p.isStatic) {
          const alpha = p.life < 0.4 ? p.life / 0.4 : 1;
          ctx.setGlobalAlpha(alpha);
        } else {
          ctx.setGlobalAlpha(1);
        }
            
        ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2);
        ctx.setFillStyle(p.color);
        ctx.fill();
    
        if (p.effectLife && p.effectLife > 0 && !p.isStatic) {
          ctx.setGlobalAlpha(p.effectLife * 0.9);
          ctx.setFillStyle('#FFFFFF');
          ctx.fill();
        }
            
        ctx.setGlobalAlpha(1);
        updatedParticles.push(p);
      }

      // 限制粒子数量，调高以容纳停留的粒子
      if (updatedParticles.length > 1500) {
        updatedParticles.splice(0, updatedParticles.length - 1500);
      }

      // 小程序 Canvas 需要调用 draw 方法才能显示
      ctx.draw(false);
      
      this.setData({ particles: updatedParticles });
    },

    createExplosion(x, y) {
      const isAnxiety = this.data.selectedEmotion === 'anxiety';
      const intensity = isAnxiety ? 400 : (this.data.selectedEmotion === 'sadness' ? 150 : 250);
      // 再次提速，配合超级重力
      const speed = isAnxiety ? 320 : (this.data.selectedEmotion === 'sadness' ? 100 : 260); 
      const colors = EMOTION_CONFIG[this.data.selectedEmotion].colors;
      const particles = [];
      
      const canvasX = x;
      const canvasY = y;
      
      if (this.data.selectedEmotion === 'sadness') {
        for (let i = 0; i < intensity; i++) {
          const angle = (Math.random() - 0.5) * Math.PI * 0.8;
          const velocity = Math.random() * speed + 40;
          const size = Math.random() * 5 + 2;
          particles.push({
            x: canvasX + (Math.random() - 0.5) * 250,
            y: canvasY,
            vx: Math.sin(angle) * velocity * 0.6,
            vy: Math.cos(angle) * velocity,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: size,
            life: 1.0,
            isStatic: false,
            effectLife: 0.8
          });
        }
      } else {
        // 极致爆发
        for (let i = 0; i < intensity; i++) {
          const angle = Math.random() * Math.PI * 2;
          const velocity = (Math.random() * 0.95 + 0.05) * speed;
          const size = Math.random() * (isAnxiety ? 8 : 6) + 3;
          particles.push({
            x: canvasX,
            y: canvasY,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: size,
            life: 1.0,
            isStatic: false,
            effectLife: 1.0
          });
        }

        if (isAnxiety) {
          for (let i = 0; i < 35; i++) { 
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 180 + 120; // 碎片瞬发速度
            particles.push({
              x: canvasX,
              y: canvasY,
              vx: Math.cos(angle) * velocity,
              vy: Math.sin(angle) * velocity,
              color: '#FFFFFF',
              size: Math.random() * 14 + 7,
              life: 1.0,
              isStatic: false,
              effectLife: 1.5
            });
          }
        }
      }
      
      // 添加闪光效果
      this.setData({
        showFlash: true,
        particles: [...this.data.particles, ...particles]
      });
      
      setTimeout(() => {
        this.setData({ showFlash: false });
      }, 200);
    },

    selectEmotion(e) {
      const emotion = e.currentTarget.dataset.emotion;
      this.setData({
        selectedEmotion: emotion,
        bgClass: EMOTION_CONFIG[emotion].bg,
        currentInstruction: EMOTION_CONFIG[emotion].instruction
      });
    },

    onInputChange(e) {
      const value = e.detail.value || '';
      this.setData({
        input: value,
        canSubmit: value.trim().length > 0
      });
    },

    handleSubmit() {
      if (!this.data.input.trim()) return;
      this.setData({
        isReady: true,
        hp: this.data.selectedEmotion === 'anger' ? 10 : 1, // 愤怒模式需要点击10次
        cracks: []
      });
    },

    triggerFloatingDestruction() {
      // 低落模式：飘落动画
      this.setData({
        isFloating: true
      });
      
      // 延迟查询，确保动画已开始
      setTimeout(() => {
        const query = this.createSelectorQuery();
        query.select('#stress-box').boundingClientRect((boxRect) => {
          query.select('.canvas-container').boundingClientRect((containerRect) => {
            if (boxRect && containerRect) {
              // 计算相对于 Canvas 容器的中心点
              const centerX = boxRect.left - containerRect.left + boxRect.width / 2;
              const centerY = boxRect.top - containerRect.top + boxRect.height / 2;
              // 创建飘落粒子效果
              this.createExplosion(centerX, centerY);
            }
          });
        }).exec();
      }, 100);
      
      // 飘落动画完成后触发销毁
      setTimeout(() => {
        this.triggerDestruction();
      }, 2500); // 2.5秒后完成飘落动画
    },

    triggerDestruction() {
      // 1. 立即停止任何充能定时器并标记状态，防止重复触发
      if (this.data.chargeTimer) {
        clearTimeout(this.data.chargeTimer);
      }
      
      const currentText = this.data.input;
      const currentEmotion = this.data.selectedEmotion;

      // 2. 使用 SelectorQuery 获取位置（修正后的用法）
      const query = this.createSelectorQuery().in(this);
      query.select('#stress-box').boundingClientRect();
      query.select('.canvas-container').boundingClientRect();
      
      query.exec((res) => {
        const boxRect = res[0];
        const containerRect = res[1];
        
        // 默认在屏幕中心爆炸作为兜底
        let centerX = this.data.canvasWidth / 2;
        let centerY = this.data.canvasHeight / 2;
        
        if (boxRect && containerRect) {
          centerX = boxRect.left - containerRect.left + boxRect.width / 2;
          centerY = boxRect.top - containerRect.top + boxRect.height / 2;
        }

        // 3. 准备治愈语录数据
        const wisdom = getHealingWisdom(currentText, currentEmotion);
        const historyItemWithWisdom = {
          id: Date.now().toString(),
          text: currentText,
          emotion: currentEmotion,
          timestamp: Date.now(),
          emotionLabel: EMOTION_CONFIG[currentEmotion].label,
          wisdom
        };

        // 4. 保存到后端数据库（异步，不阻塞 UI）
        api.addRecord({
          stressText: currentText,
          emotion: currentEmotion,
          wisdom: wisdom
        }).then(res => {
          console.log('[stress-shredder] 记录保存成功:', res.data);
        }).catch(err => {
          console.error('[stress-shredder] 记录保存失败:', err);
        });

        // 5. 彻底切回到表单页面，并清理所有状态
        this.setData({
          input: '',
          isReady: false,
          isLoadingAi: false,
          isFloating: false,
          isCharging: false,
          chargeProgress: 0,
          boxStyle: '',
          history: [...this.data.history, historyItemWithWisdom]
        }, () => {
          // 5. 在 setData 成功回调后触发效果，确保此时已经回到主页面
          if (currentEmotion !== 'sadness') {
            setTimeout(() => {
              this.createExplosion(centerX, centerY);
              wx.vibrateLong(); 
            }, 50);
          }
        });
      });
    },

    handleTouchStart(e) {
      if (!this.data.isReady) return;

      if (this.data.selectedEmotion === 'anxiety') {
        // 开始充能
        this.setData({
          isCharging: true,
          chargeStartTime: Date.now(),
          pressed: true
        });
        this.startCharging();
      } else if (this.data.selectedEmotion === 'anger') {
        // 点击逻辑
        const touch = e.touches[0];
        const query = this.createSelectorQuery();
        query.select('#stress-box').boundingClientRect((rect) => {
          if (rect) {
            const relativeX = touch.clientX - rect.left;
            const relativeY = touch.clientY - rect.top;
            
            // 添加点击波纹效果
            this.setData({
              showRipple: true,
              rippleStyle: `left: ${relativeX}px; top: ${relativeY}px;`
            });
            
            setTimeout(() => {
              this.setData({ showRipple: false });
            }, 600);
            
            const newHp = this.data.hp - 1;
            const remainingHp = newHp;
            const intensity = 1 - (remainingHp / 10); // 根据剩余HP计算强度
            
            // 根据剩余HP调整效果强度
            const shakeIntensity = 0.1 + intensity * 0.2; // 越接近0，震动越强
            const crackSize = 80 + intensity * 60; // 裂纹大小随HP减少而增大
            
            this.setData({
              hp: newHp,
              shake: true,
              pressed: true,
              cracks: [...this.data.cracks, {
                id: Date.now() + Math.random(),
                x: relativeX,
                y: relativeY,
                r: Math.random() * 360,
                opacity: 1,
                size: crackSize
              }]
            });
            
            // 裂纹淡出动画
            setTimeout(() => {
              const updatedCracks = this.data.cracks.map(crack => ({
                ...crack,
                opacity: crack.opacity ? crack.opacity * 0.85 : 0.85
              }));
              this.setData({ cracks: updatedCracks });
            }, 150);
            
            setTimeout(() => {
              this.setData({ 
                shake: false,
                pressed: false
              });
            }, 200);

            if (newHp <= 0) {
              this.triggerDestruction();
            }
          }
        }).exec();
      } else {
        // 低落模式：飘落动画
        this.triggerFloatingDestruction();
      }
    },

    handleTouchEnd() {
      this.setData({ pressed: false });
      
      if (this.data.selectedEmotion === 'anxiety' && this.data.isCharging) {
        if (this.data.chargeProgress >= 100) {
          this.triggerDestruction();
        } else {
          // 取消充能
          this.setData({
            isCharging: false,
            chargeProgress: 0,
            boxStyle: ''
          });
          if (this.data.chargeTimer) {
            clearTimeout(this.data.chargeTimer);
          }
        }
      }
    },

    startCharging() {
      const updateCharge = () => {
        const elapsed = Date.now() - this.data.chargeStartTime;
        const duration = 2500; // 增加到2.5秒，给用户更长的预期感
        const progress = Math.min(elapsed / duration, 1) * 100;
        
        // 抖动强度随进度增加
        const intensity = progress / 100;
        const scale = 1 - (intensity * 0.1); // 逐渐收缩，像是在积攒能量
        const brightness = 100 - (intensity * 20);
        
        // 随机偏移量模拟剧烈抖动
        const shakeX = (Math.random() - 0.5) * intensity * 20;
        const shakeY = (Math.random() - 0.5) * intensity * 20;
        const rotation = (Math.random() - 0.5) * intensity * 10;
        
        this.setData({
          chargeProgress: progress,
          boxStyle: `transform: translate(${shakeX}rpx, ${shakeY}rpx) scale(${scale}) rotate(${rotation}deg); filter: brightness(${brightness}%) saturate(${100 + progress}%);`
        });
        
        // 触感反馈：越接近爆炸，震动越密集
        if (progress > 10 && Math.random() < (progress / 100)) {
          wx.vibrateShort({ type: 'light' });
        }
        
        if (progress >= 100) {
          this.triggerDestruction();
        } else if (this.data.isCharging) {
          const timer = setTimeout(updateCharge, 16);
          this.setData({ chargeTimer: timer });
        }
      };
      updateCharge();
    },

    onCanvasTouch() {
      // Canvas 触摸事件（如果需要）
    },

    onCanvasTouchEnd() {
      // Canvas 触摸结束事件
    }
  }
});

