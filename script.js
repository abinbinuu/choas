// Thought Jar - JavaScript Functionality
class ThoughtJar {
    constructor() {
        this.thoughts = this.loadThoughts();
        this.dailyThoughts = this.loadDailyThoughts();
        this.drawHistory = this.loadDrawHistory();
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
        this.updateStats();
        this.checkDailyThought();
    }

    bindEvents() {
        // Add thought button
        document.getElementById('addThought').addEventListener('click', () => {
            this.addThought();
        });

        // Enter key in textarea
        document.getElementById('thoughtInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.addThought();
            }
        });

        // Draw thought button
        document.getElementById('drawThought').addEventListener('click', () => {
            this.drawDailyThought();
        });

        // Toggle all thoughts
        document.getElementById('toggleAllThoughts').addEventListener('click', () => {
            this.toggleAllThoughts();
        });
    }

    addThought() {
        const input = document.getElementById('thoughtInput');
        const thoughtText = input.value.trim();

        if (!thoughtText) {
            this.showMessage('Please write a thought first!', 'error');
            return;
        }

        const thought = {
            id: Date.now(),
            text: thoughtText,
            dateAdded: new Date().toISOString(),
            dateDrawn: null
        };

        this.thoughts.push(thought);
        this.saveThoughts();
        
        input.value = '';
        this.updateUI();
        this.updateStats();
        this.animateJar();
        
        this.showMessage('Thought added to jar! 🌟', 'success');
    }

    drawDailyThought() {
        // Get all available thoughts (no restriction on drawn thoughts)
        const availableThoughts = this.thoughts.filter(thought => thought.text.trim());
        
        if (availableThoughts.length === 0) {
            this.showMessage('No thoughts in the jar! Add some thoughts first. 📝', 'info');
            return;
        }

        // Pick random thought from all available thoughts
        const randomIndex = Math.floor(Math.random() * availableThoughts.length);
        const selectedThought = availableThoughts[randomIndex];
        
        // Track when it was drawn (but don't restrict future draws)
        const now = new Date();
        const drawTime = now.toLocaleString();
        
        // Add to draw history (keep last few draws)
        if (!this.drawHistory) {
            this.drawHistory = [];
        }
        
        this.drawHistory.unshift({
            thought: selectedThought,
            drawnAt: drawTime
        });
        
        // Keep only last 10 draws in history
        this.drawHistory = this.drawHistory.slice(0, 10);
        this.saveDrawHistory();
        
        this.displayThought(selectedThought);
        this.animateJar();
        this.showLastDrawnTime(drawTime);
    }

    displayThought(thought) {
        const display = document.getElementById('drawnThought');
        display.textContent = thought.text;
        display.classList.add('show');
        
        // Add some sparkle effect
        setTimeout(() => {
            display.style.transform = 'scale(1.05)';
            setTimeout(() => {
                display.style.transform = 'scale(1)';
            }, 200);
        }, 100);
    }

    toggleAllThoughts() {
        const container = document.getElementById('allThoughts');
        const button = document.getElementById('toggleAllThoughts');
        
        if (container.classList.contains('hidden')) {
            this.showAllThoughts();
            container.classList.remove('hidden');
            button.textContent = 'Hide All Thoughts';
        } else {
            container.classList.add('hidden');
            button.textContent = 'View All Thoughts';
        }
    }

    showAllThoughts() {
        const container = document.getElementById('allThoughts');
        
        if (this.thoughts.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #95a5a6; font-style: italic;">No thoughts in the jar yet. Add your first thought!</p>';
            return;
        }

        const thoughtsHTML = this.thoughts
            .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
            .map(thought => `
                <div class="thought-item" data-id="${thought.id}">
                    <button class="delete-btn" onclick="thoughtJar.deleteThought(${thought.id})" title="Delete thought">×</button>
                    <div class="thought-text">${this.escapeHtml(thought.text)}</div>
                    <div class="thought-date">
                        Added: ${this.formatDate(thought.dateAdded)}
                        ${thought.dateDrawn ? `• Drawn: ${this.formatDate(thought.dateDrawn)}` : '• Not drawn yet'}
                    </div>
                </div>
            `).join('');

        container.innerHTML = thoughtsHTML;
    }

    deleteThought(thoughtId) {
        if (!confirm('Are you sure you want to delete this thought?')) {
            return;
        }

        this.thoughts = this.thoughts.filter(thought => thought.id !== thoughtId);
        
        // Also remove from daily thoughts if it was drawn
        Object.keys(this.dailyThoughts).forEach(date => {
            if (this.dailyThoughts[date].id === thoughtId) {
                delete this.dailyThoughts[date];
            }
        });

        this.saveThoughts();
        this.saveDailyThoughts();
        this.updateUI();
        this.updateStats();
        this.showAllThoughts(); // Refresh the list
        
        this.showMessage('Thought deleted! 🗑️', 'info');
    }

    checkDailyThought() {
        const today = this.getTodayString();
        if (this.dailyThoughts[today]) {
            this.displayThought(this.dailyThoughts[today]);
            this.showLastDrawnDate(today);
        }
    }

    showLastDrawnDate(date) {
        const lastDrawnEl = document.getElementById('lastDrawn');
        if (date === this.getTodayString()) {
            lastDrawnEl.textContent = 'Drawn today';
        } else {
            lastDrawnEl.textContent = `Last drawn: ${this.formatDate(date)}`;
        }
    }

    updateUI() {
        const count = this.thoughts.length;
        
        document.getElementById('thoughtsCount').textContent = 
            `${count} thought${count !== 1 ? 's' : ''} in jar`;
    }

    updateStats() {
        const totalThoughts = this.thoughts.length;
        const timesDrawn = this.drawHistory ? this.drawHistory.length : 0;
        
        document.getElementById('totalThoughts').textContent = totalThoughts;
        document.getElementById('daysUsed').textContent = timesDrawn;
    }

    animateJar() {
        const jar = document.querySelector('.jar');
        jar.classList.add('shake');
        setTimeout(() => {
            jar.classList.remove('shake');
        }, 500);
    }

    showMessage(message, type = 'info') {
        // Create a temporary message element
        const messageEl = document.createElement('div');
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: fadeInUp 0.3s ease;
        `;

        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            info: '#3498db'
        };

        messageEl.style.background = colors[type] || colors.info;
        messageEl.textContent = message;
        
        document.body.appendChild(messageEl);
        
        setTimeout(() => {
            messageEl.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => {
                document.body.removeChild(messageEl);
            }, 300);
        }, 3000);
    }

    // Utility methods
    getTodayString() {
        return new Date().toISOString().split('T')[0];
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Storage methods
    saveThoughts() {
        localStorage.setItem('thoughtJar_thoughts', JSON.stringify(this.thoughts));
    }

    loadThoughts() {
        const saved = localStorage.getItem('thoughtJar_thoughts');
        return saved ? JSON.parse(saved) : [];
    }

    saveDailyThoughts() {
        localStorage.setItem('thoughtJar_dailyThoughts', JSON.stringify(this.dailyThoughts));
    }

    loadDailyThoughts() {
        const saved = localStorage.getItem('thoughtJar_dailyThoughts');
        return saved ? JSON.parse(saved) : {};
    }

    saveDrawHistory() {
        localStorage.setItem('thoughtJar_drawHistory', JSON.stringify(this.drawHistory));
    }

    loadDrawHistory() {
        const saved = localStorage.getItem('thoughtJar_drawHistory');
        return saved ? JSON.parse(saved) : [];
    }

    showLastDrawnTime(drawTime) {
        const lastDrawnEl = document.getElementById('lastDrawn');
        lastDrawnEl.textContent = `Last drawn: ${drawTime}`;
    }
}

// Add some sample thoughts for demo purposes
function addSampleThoughts() {
    const samples = [
        "What if dreams are just our brain's way of defragmenting?",
        "Why do we say 'after dark' when it's really after light?",
        "If time is relative, is procrastination just time management?",
        "What would happen if gravity worked sideways for one day?",
        "Do fish get thirsty?",
        "Is the universe expanding or are we shrinking?",
        "What if colors look different to everyone but we'd never know?",
        "Why don't we ever see baby pigeons?",
        "If you're waiting for the waiter, aren't you the waiter?",
        "What's the opposite of opposite?"
    ];

    const existingThoughts = JSON.parse(localStorage.getItem('thoughtJar_thoughts') || '[]');
    
    if (existingThoughts.length === 0) {
        const sampleThoughts = samples.slice(0, 5).map((text, index) => ({
            id: Date.now() + index,
            text: text,
            dateAdded: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
            dateDrawn: null
        }));
        
        localStorage.setItem('thoughtJar_thoughts', JSON.stringify(sampleThoughts));
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Add sample thoughts if none exist
    addSampleThoughts();
    
    // Initialize the Thought Jar
    window.thoughtJar = new ThoughtJar();
    
    // Add some helpful keyboard shortcuts info
    const helpText = document.createElement('div');
    helpText.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 10px;
        font-size: 0.8rem;
        opacity: 0.7;
        z-index: 100;
    `;
    helpText.innerHTML = 'Press <kbd>Ctrl + Enter</kbd> to quickly add a thought';
    document.body.appendChild(helpText);
    
    // Hide help text after a few seconds
    setTimeout(() => {
        helpText.style.transition = 'opacity 0.5s ease';
        helpText.style.opacity = '0';
        setTimeout(() => {
            if (helpText.parentNode) {
                helpText.parentNode.removeChild(helpText);
            }
        }, 500);
    }, 5000);
});

// Add some CSS for the fade out animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-20px); }
    }
    
    kbd {
        background: rgba(255, 255, 255, 0.2);
        padding: 2px 6px;
        border-radius: 3px;
        font-family: monospace;
        font-size: 0.9em;
    }
`;
document.head.appendChild(style);
