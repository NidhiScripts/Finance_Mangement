// js/storage.js

const STORAGE_KEY = 'financeFlow_transactions';

class StorageService {
    static getTransactions() {
        const data = localStorage.getItem(STORAGE_KEY);
        // Sort by date descending
        return data ? JSON.parse(data).sort((a, b) => new Date(b.date) - new Date(a.date)) : [];
    }

    static saveTransactions(transactions) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    }

    static addTransaction(transaction) {
        const transactions = this.getTransactions();
        transactions.push({
            ...transaction,
            id: Date.now().toString()
        });
        this.saveTransactions(transactions);
        
        // Trigger generic custom event to notify other scripts
        document.dispatchEvent(new Event('transactionsUpdated'));
    }

    static deleteTransaction(id) {
        let transactions = this.getTransactions();
        transactions = transactions.filter(t => t.id !== id);
        this.saveTransactions(transactions);
        
        document.dispatchEvent(new Event('transactionsUpdated'));
    }

    static getSummary() {
        const transactions = this.getTransactions();
        let income = 0;
        let expense = 0;

        // Current month filter
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        transactions.forEach(t => {
            const tDate = new Date(t.date);
            if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
                if (t.type === 'income') {
                    income += parseFloat(t.amount);
                } else {
                    expense += parseFloat(t.amount);
                }
            }
        });

        return {
            income,
            expense,
            balance: income - expense
        };
    }

    static getExpensesByCategory() {
        const transactions = this.getTransactions();
        const currentMonth = new Date().getMonth();
        const expenses = {};

        transactions.forEach(t => {
            const tDate = new Date(t.date);
            if (t.type === 'expense' && tDate.getMonth() === currentMonth) {
                expenses[t.category] = (expenses[t.category] || 0) + parseFloat(t.amount);
            }
        });

        return expenses;
    }

    static getSpendingPatterns() {
        // Get daily spending for current month
        const transactions = this.getTransactions();
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        // Find days in current month
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        
        // Initialize array for all days
        const dailySpending = Array(daysInMonth).fill(0);

        transactions.forEach(t => {
            const tDate = new Date(t.date);
            if (t.type === 'expense' && tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
                const day = tDate.getDate() - 1; // 0-indexed
                dailySpending[day] += parseFloat(t.amount);
            }
        });

        const labels = Array.from({length: daysInMonth}, (_, i) => i + 1);
        
        return {
            labels,
            data: dailySpending
        };
    }
}

// Global scope
window.StorageService = StorageService;
