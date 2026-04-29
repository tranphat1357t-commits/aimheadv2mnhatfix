let isPlaying = false;
let particlesEnabled = true;
let soundEffectsEnabled = true;
let menuMinimized = false;
let performanceInterval;
const backgroundMusic = document.getElementById('background-music');
const volumeSlider = document.getElementById('volume-slider');
const musicToggle = document.getElementById('music-toggle');
const featureStates = {
    head: false,
    shoulder: false,
    arms: false,
    torso: false,
    legs: false,
    esp: false,
    speed: false,
    recoil: false,
    wallhack: false,
    autofire: false
};
document.addEventListener('DOMContentLoaded', function() {
    initializeAudio();
    initializeFeatures();
    initializeSettings();
    startPerformanceMonitor();
    setupEventListeners();
    loadConfiguration();
    playSound('startup');
    showNotification('SENSI LOCK APP loaded successfully!', 'success');
});
function initializeAudio() {
    backgroundMusic.volume = volumeSlider.value / 100;
    volumeSlider.addEventListener('input', function() {
        backgroundMusic.volume = this.value / 100;
        if (soundEffectsEnabled) {
            playSound('click');
        }
    });
    musicToggle.addEventListener('click', function() {
        toggleMusic();
    });
}

function toggleMusic() {
    if (isPlaying) {
        backgroundMusic.pause();
        musicToggle.innerHTML = '<i class="fas fa-play"></i><span>Play Music</span>';
        isPlaying = false;
    } else {
        backgroundMusic.play().catch(e => {
            console.log('Audio play failed:', e);
            showNotification('Cannot play audio. User interaction required.', 'warning');
        });
        musicToggle.innerHTML = '<i class="fas fa-pause"></i><span>Pause Music</span>';
        isPlaying = true;
    }
    
    if (soundEffectsEnabled) {
        playSound('button');
    }
}

function playSound(type) {
    if (!soundEffectsEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    switch(type) {
        case 'click':
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            break;
        case 'button':
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
            break;
        case 'startup':
            oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.3);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            break;
        case 'success':
            oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            break;
    }
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}
function initializeFeatures() {
    document.querySelectorAll('.toggle-input').forEach(toggle => {
        toggle.addEventListener('change', function() {
            const featureName = this.getAttribute('data-feature') || this.id.replace('aim-', '').replace('-', '');
            handleFeatureToggle(featureName, this.checked, this);
        });
    });
}

function handleFeatureToggle(featureName, enabled, element) {
    const featureDisplayNames = {
        head: 'AIMBOTXIT - Head',
        shoulder: 'AOTUBOTDRAG - Shoulder',
        arms: 'AIMLOCKXIT1.0 - Arms',
        torso: 'AIMSITXPORT - Torso',
        legs: 'SENSIPHONE - Legs',
        esp: 'ESP VISION',
        speed: 'SPEED HACK',
        recoil: 'NO RECOIL',
        wallhack: 'WALL HACK',
        autofire: 'AUTO FIRE'
    };
    featureStates[featureName] = enabled;
    updateTargetDots(featureName, enabled);
    const displayName = featureDisplayNames[featureName] || featureName.toUpperCase();
    const status = enabled ? 'activated' : 'deactivated';
    showNotification(`${displayName} ${status}`, enabled ? 'success' : 'warning');
    if (soundEffectsEnabled) {
        playSound(enabled ? 'success' : 'click');
    }
    createRippleEffect(element.parentElement);
    saveConfiguration();
}

function updateTargetDots(featureName, enabled) {
    const dotMapping = {
        head: ['.head-dot'],
        shoulder: ['.shoulder-dot'],
        arms: ['.arm-left-dot', '.arm-right-dot'],
        torso: ['.torso-dot'],
        legs: ['.leg-left-dot', '.leg-right-dot']
    };
    
    const dots = dotMapping[featureName];
    if (dots) {
        dots.forEach(dotSelector => {
            const dot = document.querySelector(dotSelector);
            if (dot) {
                if (enabled) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            }
        });
    }
}

function createRippleEffect(element) {
    const ripple = document.createElement('div');
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'hsla(240 100% 50% / 0.3)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'ripple 0.6s linear';
    ripple.style.pointerEvents = 'none';
    
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = '50%';
    ripple.style.top = '50%';
    ripple.style.marginLeft = -size / 2 + 'px';
    ripple.style.marginTop = -size / 2 + 'px';
    
    element.style.position = 'relative';
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}
function initializeSettings() {
    const themeSelect = document.getElementById('theme-select');
    const particlesToggle = document.getElementById('particles-toggle');
    const soundEffectsToggle = document.getElementById('sound-effects');
    const opacitySlider = document.getElementById('opacity-slider');
    themeSelect.addEventListener('change', function() {
        changeTheme(this.value);
    });
    particlesToggle.addEventListener('change', function() {
        particlesEnabled = this.checked;
        if (particlesEnabled) {
            startParticles();
        } else {
            stopParticles();
        }
    });
    soundEffectsToggle.addEventListener('change', function() {
        soundEffectsEnabled = this.checked;
    });
    opacitySlider.addEventListener('input', function() {
        const opacity = this.value / 100;
        document.querySelector('.menu-container').style.opacity = opacity;
    });
}

function changeTheme(theme) {
    document.body.className = theme !== 'default' ? `theme-${theme}` : '';
    showNotification(`Theme changed to ${theme}`, 'success');
    
    if (soundEffectsEnabled) {
        playSound('button');
    }
}

function toggleSettings() {
    const settingsPanel = document.getElementById('settings-panel');
    settingsPanel.classList.toggle('active');
    
    if (soundEffectsEnabled) {
        playSound('click');
    }
}

function minimizeMenu() {
    const menuContainer = document.querySelector('.menu-container');
    
    if (menuMinimized) {
        menuContainer.style.transform = 'scale(1)';
        menuContainer.style.opacity = '1';
        menuMinimized = false;
    } else {
        menuContainer.style.transform = 'scale(0.8)';
        menuContainer.style.opacity = '0.7';
        menuMinimized = true;
    }
    
    if (soundEffectsEnabled) {
        playSound('click');
    }
}
function startPerformanceMonitor() {
    performanceInterval = setInterval(() => {
        updatePerformanceMetrics();
    }, 1000);
}

function updatePerformanceMetrics() {
    const cpuUsage = Math.floor(Math.random() * 30) + 35; 
    const fps = Math.floor(Math.random() * 20) + 130;
    const ping = Math.floor(Math.random() * 15) + 20; 
    
    document.getElementById('cpu-usage').textContent = `${cpuUsage}%`;
    document.getElementById('fps-counter').textContent = fps;
    document.getElementById('ping-value').textContent = `${ping}ms`;
    const cpuElement = document.getElementById('cpu-usage');
    const fpsElement = document.getElementById('fps-counter');
    const pingElement = document.getElementById('ping-value');
    if (cpuUsage > 60) {
        cpuElement.style.color = 'hsl(var(--error-color))';
    } else if (cpuUsage > 45) {
        cpuElement.style.color = 'hsl(var(--warning-color))';
    } else {
        cpuElement.style.color = 'hsl(var(--success-color))';
    }
    if (fps < 60) {
        fpsElement.style.color = 'hsl(var(--error-color))';
    } else if (fps < 120) {
        fpsElement.style.color = 'hsl(var(--warning-color))';
    } else {
        fpsElement.style.color = 'hsl(var(--success-color))';
    }
    if (ping > 50) {
        pingElement.style.color = 'hsl(var(--error-color))';
    } else if (ping > 30) {
        pingElement.style.color = 'hsl(var(--warning-color))';
    } else {
        pingElement.style.color = 'hsl(var(--success-color))';
    }
}
function saveConfiguration() {
    const config = {
        features: featureStates,
        settings: {
            theme: document.getElementById('theme-select').value,
            particlesEnabled: particlesEnabled,
            soundEffectsEnabled: soundEffectsEnabled,
            volume: volumeSlider.value,
            opacity: document.getElementById('opacity-slider').value
        },
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('xitpanelios-config', JSON.stringify(config));
}

function loadConfiguration() {
    const configData = localStorage.getItem('xitpanelios-config');
    if (configData) {
        try {
            const config = JSON.parse(configData);
            if (config.features) {
                Object.keys(config.features).forEach(feature => {
                    const element = document.getElementById(`aim-${feature}`) || 
                                  document.getElementById(feature.replace(/([A-Z])/g, '-$1').toLowerCase());
                    if (element) {
                        element.checked = config.features[feature];
                        featureStates[feature] = config.features[feature];
                        updateTargetDots(feature, config.features[feature]);
                    }
                });
            }
            if (config.settings) {
                if (config.settings.theme) {
                    document.getElementById('theme-select').value = config.settings.theme;
                    changeTheme(config.settings.theme);
                }
                
                if (config.settings.volume) {
                    volumeSlider.value = config.settings.volume;
                    backgroundMusic.volume = config.settings.volume / 100;
                }
                
                if (config.settings.opacity) {
                    document.getElementById('opacity-slider').value = config.settings.opacity;
                    document.querySelector('.menu-container').style.opacity = config.settings.opacity / 100;
                }
                
                particlesEnabled = config.settings.particlesEnabled !== false;
                soundEffectsEnabled = config.settings.soundEffectsEnabled !== false;
                
                document.getElementById('particles-toggle').checked = particlesEnabled;
                document.getElementById('sound-effects').checked = soundEffectsEnabled;
            }
            
            showNotification('Configuration loaded successfully', 'success');
        } catch (e) {
            console.error('Failed to load configuration:', e);
            showNotification('Failed to load configuration', 'error');
        }
    }
}

function exportConfig() {
    const config = {
        features: featureStates,
        settings: {
            theme: document.getElementById('theme-select').value,
            particlesEnabled: particlesEnabled,
            soundEffectsEnabled: soundEffectsEnabled,
            volume: volumeSlider.value,
            opacity: document.getElementById('opacity-slider').value
        },
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `xitpanelios-config-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('Configuration exported successfully', 'success');
    
    if (soundEffectsEnabled) {
        playSound('success');
    }
}

function importConfig() {
    const fileInput = document.getElementById('config-file-input');
    fileInput.click();
    
    fileInput.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const config = JSON.parse(e.target.result);
                    applyConfiguration(config);
                    showNotification('Configuration imported successfully', 'success');
                    
                    if (soundEffectsEnabled) {
                        playSound('success');
                    }
                } catch (error) {
                    console.error('Failed to import configuration:', error);
                    showNotification('Failed to import configuration', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
}

function applyConfiguration(config) {
    if (config.features) {
        Object.keys(config.features).forEach(feature => {
            const element = document.getElementById(`aim-${feature}`) || 
                          document.getElementById(feature.replace(/([A-Z])/g, '-$1').toLowerCase());
            if (element) {
                element.checked = config.features[feature];
                featureStates[feature] = config.features[feature];
                updateTargetDots(feature, config.features[feature]);
            }
        });
    }
    
    if (config.settings) {
        if (config.settings.theme) {
            document.getElementById('theme-select').value = config.settings.theme;
            changeTheme(config.settings.theme);
        }
        
        if (config.settings.volume) {
            volumeSlider.value = config.settings.volume;
            backgroundMusic.volume = config.settings.volume / 100;
        }
        
        if (config.settings.opacity) {
            document.getElementById('opacity-slider').value = config.settings.opacity;
            document.querySelector('.menu-container').style.opacity = config.settings.opacity / 100;
        }
        
        particlesEnabled = config.settings.particlesEnabled !== false;
        soundEffectsEnabled = config.settings.soundEffectsEnabled !== false;
        
        document.getElementById('particles-toggle').checked = particlesEnabled;
        document.getElementById('sound-effects').checked = soundEffectsEnabled;
    }
    
    saveConfiguration();
}
function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    container.appendChild(notification);
        setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'notificationSlide 0.3s ease-out reverse';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 3000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'error': return 'fa-times-circle';
        default: return 'fa-info-circle';
    }
}
function setupEventListeners() {
    document.querySelectorAll('button, .toggle-label, .control-btn').forEach(element => {
        element.addEventListener('click', () => {
            if (soundEffectsEnabled) {
                playSound('click');
            }
        });
    });
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey) {
            switch (e.key) {
                case 's':
                    e.preventDefault();
                    saveConfiguration();
                    showNotification('Configuration saved', 'success');
                    break;
                case 'e':
                    e.preventDefault();
                    exportConfig();
                    break;
                case 'i':
                    e.preventDefault();
                    importConfig();
                    break;
                case ',':
                    e.preventDefault();
                    toggleSettings();
                    break;
            }
        }
        if (e.key === 'Escape') {
            const settingsPanel = document.getElementById('settings-panel');
            if (settingsPanel.classList.contains('active')) {
                toggleSettings();
            }
        }
    });
    window.addEventListener('resize', function() {
        if (window.particlesRenderer) {
            window.particlesRenderer.resize();
        }
    });
    document.querySelectorAll('.menu-container, .settings-panel').forEach(element => {
        element.addEventListener('contextmenu', function(e) {
            e.preventDefault();
        });
    });
}
window.addEventListener('beforeunload', function() {
    if (performanceInterval) {
        clearInterval(performanceInterval);
    }
    saveConfiguration();
});
if (particlesEnabled) {
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(() => {
            if (window.startParticles) {
                startParticles();
            }
        }, 500);
    });
}