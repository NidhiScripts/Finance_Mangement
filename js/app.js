// js/app.js

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const addTransactionBtn = document.getElementById('addTransactionBtn');
    const transactionModal = document.getElementById('transactionModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const transactionForm = document.getElementById('transactionForm');
    
    const typeRadios = document.querySelectorAll('input[name="type"]');
    const categoryWrapper = document.getElementById('categoryWrapper');
    const categorySelect = document.getElementById('category');
    
    // Summary Cards
    const totalBalanceEl = document.getElementById('totalBalance');
    const totalIncomeEl = document.getElementById('totalIncome');
    const totalExpenseEl = document.getElementById('totalExpense');
    
    // Transactions Table
    const tableBody = document.getElementById('transactionTableBody');
    const emptyState = document.getElementById('emptyState');

    // Utility to format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    // Utility to format date
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Initialize UI
    const initUI = () => {
        updateSummary();
        renderTransactions();
        
        // Default date to today
        document.getElementById('date').valueAsDate = new Date();
    };

    // Modal Management
    const openModal = () => {
        transactionModal.classList.add('active');
    };

    const closeModal = () => {
        transactionModal.classList.remove('active');
        transactionForm.reset();
        document.getElementById('date').valueAsDate = new Date();
        categoryWrapper.style.display = 'flex'; // Default for expense
    };

    // Event Listeners
    addTransactionBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelModalBtn.addEventListener('click', closeModal);
    
    // Close modal on outside click
    transactionModal.addEventListener('click', (e) => {
        if (e.target === transactionModal) {
            closeModal();
        }
    });

    // Handle Income/Expense toggle to hide/show categories
    typeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'income') {
                categoryWrapper.style.display = 'none';
                categorySelect.removeAttribute('required');
            } else {
                categoryWrapper.style.display = 'flex';
                categorySelect.setAttribute('required', '');
            }
        });
    });

    // Form Submission
    transactionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const type = document.querySelector('input[name="type"]:checked').value;
        const title = document.getElementById('title').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const date = document.getElementById('date').value;
        const category = type === 'expense' ? categorySelect.value : 'Income';
        
        const transaction = {
            type,
            title,
            amount,
            date,
            category
        };
        
        // Save using Storage Service
        StorageService.addTransaction(transaction);
        
        closeModal();
    });

    // Listen for custom event from StorageService
    document.addEventListener('transactionsUpdated', () => {
        updateSummary();
        renderTransactions();
    });

    // Update Dashboard Summary
    const updateSummary = () => {
        const { income, expense, balance } = StorageService.getSummary();
        
        totalBalanceEl.textContent = formatCurrency(balance);
        totalIncomeEl.textContent = formatCurrency(income);
        totalExpenseEl.textContent = formatCurrency(expense);
    };

    // Render Transaction Table
    const renderTransactions = () => {
        const transactions = StorageService.getTransactions();
        
        if (transactions.length === 0) {
            tableBody.innerHTML = '';
            tableBody.style.display = 'none';
            emptyState.style.display = 'flex';
            return;
        }

        tableBody.style.display = 'table-row-group';
        emptyState.style.display = 'none';
        
        // Show up to 5 recent transactions
        const recentTransactions = transactions.slice(0, 5);
        
        tableBody.innerHTML = recentTransactions.map(t => {
            const isExpense = t.type === 'expense';
            const amountClass = isExpense ? 'text-danger' : 'text-success';
            const amountPrefix = isExpense ? '-' : '+';
            
            return `
                <tr>
                    <td>
                        <div style="font-weight: 500;">${t.title}</div>
                    </td>
                    <td><span class="cat-badge">${t.category}</span></td>
                    <td class="muted">${formatDate(t.date)}</td>
                    <td class="row-amount ${amountClass}">
                        ${amountPrefix}${formatCurrency(t.amount)}
                        <button class="btn btn-icon delete-btn" data-id="${t.id}" style="width: 28px; height: 28px; font-size: 0.8rem; margin-left: 10px; border: none; background: transparent; color: var(--text-muted);">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
        // Attach delete listeners
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (confirm('Delete this transaction?')) {
                    StorageService.deleteTransaction(id);
                }
            });
        });
    };

    // Initial load
    initUI();
});
