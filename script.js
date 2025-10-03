class ProfessionalCalculator {
    constructor() {
        this.displayElement = document.getElementById('display');
        this.historyElement = document.getElementById('history');
        this.reset();
        this.setupEventListeners();
        this.addButtonFeedback();
    }

    reset() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.justCalculated = false;
        this.updateDisplay();
        this.updateHistory();
    }

    setupEventListeners() {
        // Button event listeners
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleButtonClick(e.target);
                this.animateButton(e.target);
            });
        });

        // Keyboard event listeners
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardInput(e);
        });

        // Prevent default behavior for certain keys
        document.addEventListener('keydown', (e) => {
            if (['+', '-', '*', '/', '=', 'Enter', 'Escape', 'Backspace', '.', '%'].includes(e.key)) {
                e.preventDefault();
            }
        });
    }

    addButtonFeedback() {
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('mousedown', (e) => {
                e.target.style.transform = 'translateY(0) scale(0.95)';
            });
            
            button.addEventListener('mouseup', (e) => {
                setTimeout(() => {
                    e.target.style.transform = '';
                }, 100);
            });
        });
    }

    animateButton(button) {
        button.style.transform = 'translateY(0) scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    }

    handleButtonClick(button) {
        if (button.dataset.number) {
            this.inputNumber(button.dataset.number);
        } else if (button.dataset.operation) {
            this.inputOperation(button.dataset.operation);
        } else if (button.dataset.action) {
            this.handleAction(button.dataset.action);
        }
    }

    handleKeyboardInput(e) {
        const key = e.key;
        
        if (/[0-9]/.test(key)) {
            this.inputNumber(key);
            this.highlightButton(`[data-number="${key}"]`);
        } else if (['+', '-', '*', '/'].includes(key)) {
            this.inputOperation(key);
            this.highlightButton(`[data-operation="${key}"]`);
        } else if (key === '=' || key === 'Enter') {
            this.handleAction('calculate');
            this.highlightButton('[data-action="calculate"]');
        } else if (key === '.') {
            this.handleAction('decimal');
            this.highlightButton('[data-action="decimal"]');
        } else if (key === 'Escape') {
            this.handleAction('clear');
            this.highlightButton('[data-action="clear"]');
        } else if (key === '%') {
            this.handleAction('percentage');
            this.highlightButton('[data-action="percentage"]');
        }
    }

    highlightButton(selector) {
        const button = document.querySelector(selector);
        if (button) {
            this.animateButton(button);
        }
    }

    inputNumber(num) {
        if (this.waitingForOperand) {
            this.currentValue = num;
            this.waitingForOperand = false;
        } else if (this.justCalculated) {
            this.currentValue = num;
            this.justCalculated = false;
            this.updateHistory('');
        } else {
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }
        
        this.updateDisplay();
    }

    inputOperation(nextOperation) {
        const inputValue = parseFloat(this.currentValue);

        if (this.previousValue === null) {
            this.previousValue = inputValue;
        } else if (this.operation && !this.waitingForOperand) {
            const currentValue = this.previousValue || 0;
            const result = this.calculate(currentValue, inputValue, this.operation);
            
            if (result === null) return; // Error occurred
            
            this.currentValue = String(result);
            this.previousValue = result;
            this.updateDisplay();
        }

        this.justCalculated = false;
        this.waitingForOperand = true;
        this.operation = nextOperation;
        this.updateHistory(`${this.formatNumber(this.previousValue)} ${this.getOperationSymbol(nextOperation)}`);
    }

    handleAction(action) {
        switch (action) {
            case 'calculate':
                this.performCalculation();
                break;
            case 'decimal':
                this.inputDecimal();
                break;
            case 'clear':
                this.reset();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
            case 'percentage':
                this.percentage();
                break;
        }
    }

    performCalculation() {
        const inputValue = parseFloat(this.currentValue);

        if (this.previousValue !== null && this.operation) {
            const result = this.calculate(this.previousValue, inputValue, this.operation);
            
            if (result === null) return; // Error occurred
            
            this.updateHistory(`${this.formatNumber(this.previousValue)} ${this.getOperationSymbol(this.operation)} ${this.formatNumber(inputValue)} =`);
            this.currentValue = String(result);
            this.previousValue = null;
            this.operation = null;
            this.waitingForOperand = false;
            this.justCalculated = true;
            this.updateDisplay();
        }
    }

    calculate(firstOperand, secondOperand, operation) {
        try {
            let result;
            switch (operation) {
                case '+':
                    result = firstOperand + secondOperand;
                    break;
                case '-':
                    result = firstOperand - secondOperand;
                    break;
                case '*':
                    result = firstOperand * secondOperand;
                    break;
                case '/':
                    if (secondOperand === 0) {
                        this.showError('Cannot divide by zero');
                        return null;
                    }
                    result = firstOperand / secondOperand;
                    break;
                default:
                    return secondOperand;
            }

            // Handle floating point precision issues
            if (result !== Math.floor(result)) {
                result = Math.round((result + Number.EPSILON) * 1000000000) / 1000000000;
            }

            // Check for overflow
            if (!isFinite(result)) {
                this.showError('Number too large');
                return null;
            }

            return result;
        } catch (error) {
            this.showError('Calculation error');
            return null;
        }
    }

    inputDecimal() {
        if (this.waitingForOperand) {
            this.currentValue = '0.';
            this.waitingForOperand = false;
        } else if (this.justCalculated) {
            this.currentValue = '0.';
            this.justCalculated = false;
            this.updateHistory('');
        } else if (this.currentValue.indexOf('.') === -1) {
            this.currentValue += '.';
        }
        
        this.updateDisplay();
    }

    toggleSign() {
        if (this.currentValue !== '0') {
            if (this.currentValue.startsWith('-')) {
                this.currentValue = this.currentValue.slice(1);
            } else {
                this.currentValue = '-' + this.currentValue;
            }
            this.updateDisplay();
        }
    }

    percentage() {
        const value = parseFloat(this.currentValue);
        this.currentValue = String(value / 100);
        this.updateDisplay();
        this.justCalculated = true;
    }

    updateDisplay() {
        let displayValue = this.currentValue;
        
        // Format large numbers
        const num = parseFloat(displayValue);
        if (!isNaN(num)) {
            displayValue = this.formatNumber(num);
        }
        
        this.displayElement.textContent = displayValue;
        this.displayElement.classList.remove('error');
        
        // Add smooth transition
        this.displayElement.style.opacity = '0.8';
        setTimeout(() => {
            this.displayElement.style.opacity = '1';
        }, 50);
    }

    updateHistory(text = '') {
        this.historyElement.textContent = text;
    }

    formatNumber(num) {
        if (isNaN(num)) return this.currentValue;
        
        const str = num.toString();
        
        // Handle very long numbers
        if (str.length > 12) {
            if (Math.abs(num) > 1e10 || (Math.abs(num) < 0.001 && num !== 0)) {
                return num.toExponential(6);
            } else {
                return parseFloat(num.toFixed(8)).toString();
            }
        }
        
        // Add commas for large integers (optional enhancement)
        if (Math.abs(num) >= 1000 && Number.isInteger(num)) {
            return num.toLocaleString();
        }
        
        return str;
    }

    getOperationSymbol(operation) {
        const symbols = {
            '+': '+',
            '-': '−',
            '*': '×',
            '/': '÷'
        };
        return symbols[operation] || operation;
    }

    showError(message) {
        this.displayElement.textContent = message;
        this.displayElement.classList.add('error');
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.justCalculated = false;
        
        // Clear error after 3 seconds
        setTimeout(() => {
            this.reset();
        }, 3000);
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new ProfessionalCalculator();
});

// Add smooth page transition
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});