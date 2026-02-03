class TicTacToe {
    constructor() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.gameHistory = this.loadHistory();
        
        this.cells = document.querySelectorAll('.cell');
        this.gameStatus = document.getElementById('gameStatus');
        this.resetBtn = document.getElementById('resetBtn');
        this.historyToggle = document.getElementById('historyToggle');
        this.historyPanel = document.getElementById('historyPanel');
        this.historyList = document.getElementById('historyList');
        this.winsDisplay = document.getElementById('wins');
        this.lossesDisplay = document.getElementById('losses');
        this.drawsDisplay = document.getElementById('draws');

        this.winningConditions = [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6]
        ];

        this.init();
    }

    init() {
        this.cells.forEach(cell => {
            cell.addEventListener('click', (e) => this.handleCellClick(e));
        });

        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.historyToggle.addEventListener('click', () => this.toggleHistory());
        
        this.updateStats();
        this.updateHistory();
    }

    handleCellClick(e) {
        const cell = e.target;
        const index = parseInt(cell.dataset.index);

        if (this.board[index] !== null || !this.gameActive) {
            return;
        }

        this.board[index] = 'X';
        this.updateCell(index, 'X');

        const result = this.checkWinner();
        if (result) {
            this.endGame(result);
            return;
        }

        if (this.isBoardFull()) {
            this.endGame('draw');
            return;
        }

        this.currentPlayer = 'O';
        this.gameStatus.textContent = 'Computer denkt...';
        
        setTimeout(() => this.makeAIMove(), 500);
    }

    makeAIMove() {
        const availableMoves = this.board
            .map((val, idx) => val === null ? idx : null)
            .filter(val => val !== null);

        if (availableMoves.length === 0) {
            this.endGame('draw');
            return;
        }

        const move = this.getBestMove(availableMoves);
        this.board[move] = 'O';
        this.updateCell(move, 'O');

        const result = this.checkWinner();
        if (result) {
            this.endGame(result);
            return;
        }

        if (this.isBoardFull()) {
            this.endGame('draw');
            return;
        }

        this.currentPlayer = 'X';
        this.gameStatus.textContent = 'Dein Zug!';
    }

    getBestMove(availableMoves) {
        // Minimax-Algorithmus für intelligente AI
        const scores = {};

        availableMoves.forEach(move => {
            this.board[move] = 'O';
            scores[move] = this.minimax(0, false);
            this.board[move] = null;
        });

        return Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
    }

    minimax(depth, isMaximizing) {
        const result = this.checkWinner();

        if (result === 'O') return 10 - depth;
        if (result === 'X') return depth - 10;
        if (result === 'draw') return 0;

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (this.board[i] === null) {
                    this.board[i] = 'O';
                    const score = this.minimax(depth + 1, false);
                    this.board[i] = null;
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (this.board[i] === null) {
                    this.board[i] = 'X';
                    const score = this.minimax(depth + 1, true);
                    this.board[i] = null;
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    updateCell(index, player) {
        this.cells[index].textContent = player;
        this.cells[index].classList.add(player.toLowerCase());
    }

    checkWinner() {
        for (let condition of this.winningConditions) {
            const [a, b, c] = condition;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.highlightWinningCells(condition);
                return this.board[a];
            }
        }
        return null;
    }

    highlightWinningCells(condition) {
        condition.forEach(index => {
            this.cells[index].classList.add('winner');
        });
    }

    isBoardFull() {
        return this.board.every(cell => cell !== null);
    }

    endGame(result) {
        this.gameActive = false;

        if (result === 'X') {
            this.gameStatus.textContent = '🎉 Du hast gewonnen!';
            this.addToHistory('Gewonnen', 'win');
        } else if (result === 'O') {
            this.gameStatus.textContent = '😢 Computer hat gewonnen!';
            this.addToHistory('Verloren', 'loss');
        } else if (result === 'draw') {
            this.gameStatus.textContent = '🤝 Unentschieden!';
            this.addToHistory('Unentschieden', 'draw');
        }

        this.cells.forEach(cell => cell.classList.add('disabled'));
        this.updateStats();
    }

    resetGame() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameActive = true;

        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o', 'disabled', 'winner');
        });

        this.gameStatus.textContent = 'Dein Zug!';
    }

    addToHistory(result, type) {
        const timestamp = new Date().toLocaleString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });

        const entry = {
            result,
            type,
            timestamp,
            date: new Date().getTime()
        };

        this.gameHistory.unshift(entry);
        localStorage.setItem('tictactoe-history', JSON.stringify(this.gameHistory.slice(0, 50)));
        this.updateHistory();
    }

    loadHistory() {
        const saved = localStorage.getItem('tictactoe-history');
        return saved ? JSON.parse(saved) : [];
    }

    updateStats() {
        const wins = this.gameHistory.filter(g => g.type === 'win').length;
        const losses = this.gameHistory.filter(g => g.type === 'loss').length;
        const draws = this.gameHistory.filter(g => g.type === 'draw').length;

        this.winsDisplay.textContent = wins;
        this.lossesDisplay.textContent = losses;
        this.drawsDisplay.textContent = draws;
    }

    updateHistory() {
        if (this.gameHistory.length === 0) {
            this.historyList.innerHTML = '<p class="empty-history">Keine Spiele noch</p>';
            return;
        }

        const historyHTML = this.gameHistory.slice(0, 10).map((entry, index) => `
            <div class="history-item ${entry.type}">
                <div>
                    <span class="history-result">${this.getResultEmoji(entry.type)} ${entry.result}</span>
                </div>
                <span class="history-time">${entry.timestamp}</span>
            </div>
        `).join('');

        this.historyList.innerHTML = historyHTML;
    }

    getResultEmoji(type) {
        switch(type) {
            case 'win': return '✅';
            case 'loss': return '❌';
            case 'draw': return '🤝';
            default: return '❓';
        }
    }

    toggleHistory() {
        this.historyPanel.classList.toggle('open');
        this.historyToggle.classList.toggle('active');
    }
}

// Spiel starten
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToe();
});
