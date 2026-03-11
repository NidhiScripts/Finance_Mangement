// js/analytics.js

document.addEventListener('DOMContentLoaded', () => {
    
    // DOM Elements
    const healthScoreCircle = document.getElementById('healthScoreCircle');
    const healthScoreText = document.getElementById('healthScore');
    const healthMessage = document.getElementById('healthMessage');
    const recommendationsList = document.getElementById('recommendationsList');

    const updateAnalytics = () => {
        const { income, expense } = StorageService.getSummary();
        const expensesByCategory = StorageService.getExpensesByCategory();

        calculateHealthScore(income, expense);
        generateRecommendations(income, expense, expensesByCategory);
    };

    const calculateHealthScore = (income, expense) => {
        let score = 0;
        let message = "Add transactions to calculate score.";
        let colorClass = '#6366f1'; // Primary color default

        if (income === 0 && expense === 0) {
            score = 0;
            message = "Start logging your income and expenses to see your financial health.";
        } else if (income === 0 && expense > 0) {
            score = 10;
            message = "You have expenses but no income logged this month. Track everything carefully!";
            colorClass = '#ef4444'; // Danger
        } else {
            // Calculate ratio
            const savingsRatio = (income - expense) / income;
            
            if (savingsRatio >= 0.2) {
                // Excellent (Saving 20% or more)
                score = Math.min(100, Math.round(50 + (savingsRatio * 100)));
                message = "Excellent financial health! You are saving a good portion of your income.";
                colorClass = '#10b981'; // Success
            } else if (savingsRatio >= 0.05) {
                // Good (Saving a little)
                score = Math.round(50 + (savingsRatio * 100));
                message = "Good job keeping expenses below income. Try to increase your savings rate to 20%.";
                colorClass = '#10b981';
            } else if (savingsRatio >= 0) {
                // Warning (Breaking even)
                score = Math.round(50 + (savingsRatio * 100));
                message = "You are barely breaking even. Consider cutting non-essential expenses.";
                colorClass = '#f59e0b'; // Warning
            } else {
                // Danger (Overspending)
                score = Math.max(0, Math.round(50 + (savingsRatio * 100))); // Can go very low
                message = "You are spending more than you earn! Critical action needed.";
                colorClass = '#ef4444'; // Danger
            }
        }

        // Update UI
        healthScoreText.textContent = score;
        healthMessage.textContent = message;
        
        // Update circle gradient based on score
        const gradientPercentage = score;
        healthScoreCircle.style.background = `conic-gradient(${colorClass} ${gradientPercentage}%, rgba(255,255,255,0.05) ${gradientPercentage}%)`;
    };

    const generateRecommendations = (income, expense, categoryData) => {
        const recs = [];

        if (income === 0 && expense === 0) {
            recommendationsList.innerHTML = '<p class="muted">Waiting for data...</p>';
            return;
        }

        // 1. Basic savings rule
        if (income > 0) {
            const savings = income - expense;
            if (savings < (income * 0.2)) {
                recs.push("<strong>Aim for the 50/30/20 rule.</strong> Try to save at least 20% of your income. Currently, your savings are below this target.");
            } else {
                recs.push("<strong>Great savings rate!</strong> Consider investing your surplus to build wealth over time.");
            }
        }

        // 2. Category specific rules
        if (income > 0) {
            const foodExpense = categoryData['Food'] || 0;
            const housingExpense = categoryData['Housing'] || 0;

            if (foodExpense > (income * 0.15)) {
                recs.push(`<strong>High Food Spending:</strong> You've spent a large portion of your income on food. Try meal prepping to reduce dining out costs.`);
            }

            if (housingExpense > (income * 0.35)) {
                recs.push(`<strong>Housing Alert:</strong> Your housing costs exceed 35% of your income. This might restrict your financial flexibility in the long run.`);
            }
        }

        // 3. Overspending rule
        if (expense > income && income > 0) {
            recs.push("<strong>Immediate Action:</strong> You are operating at a deficit. Review your 'Other' and 'Entertainment' categories for immediate cuts.");
        }

        // Suggest categorizing if there are many "Other"
        const otherExpense = categoryData['Other'] || 0;
        if (otherExpense > expense * 0.3) {
            recs.push("<strong>Categorize Better:</strong> Over 30% of expenses are in 'Other'. Use specific categories to get clearer insights.");
        }

        if (recs.length === 0) {
            recs.push("Keep up the good work! Your finances are looking solid this month.");
        }

        // Render to DOM
        recommendationsList.innerHTML = recs.map(r => `<div class="rec-item">${r}</div>`).join('');
    };

    // Listen for custom event
    document.addEventListener('transactionsUpdated', updateAnalytics);

    // Initial load
    updateAnalytics();
});
