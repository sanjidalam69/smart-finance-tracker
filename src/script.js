/**
 * Smart Finance Tracker
 * Premium UI Vanilla JavaScript Implementation
 */

class FinanceTracker {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.chart = null;
        this.editingId = null;
        this.currentMonth = new Date().getMonth();

        // Cache elements
        this.form = document.getElementById('transaction-form');
        this.list = document.getElementById('transaction-list');
        this.totalIncomeEl = document.getElementById('total-income');
        this.totalExpenseEl = document.getElementById('total-expense');
        this.balanceEl = document.getElementById('current-balance');
        this.monthIncomeEl = document.getElementById('month-income');
        this.monthExpenseEl = document.getElementById('month-expense');
        this.monthDisplayEl = document.getElementById('current-month-display');
        this.chartCanvas = document.getElementById('expenseChart');
        this.noDataEl = document.getElementById('no-data');
        this.searchInp = document.getElementById('search');
        this.filterSel = document.getElementById('filter');
        this.railItems = document.querySelectorAll('.nav-rail-item, .nav-mobile-item');

        // Dynamic elements added for "pro" look
        this.netWorthEl = document.getElementById('net-worth');
        this.goalPercentEl = document.getElementById('goal-percent');
        this.goalValuesEl = document.getElementById('goal-values');
        this.goalBarEl = document.getElementById('goal-bar');
        this.topSpendingMiniEl = document.getElementById('top-spending-mini');

        // Form fields
        this.typeInp = document.getElementById('type');
        this.textInp = document.getElementById('text');
        this.amountInp = document.getElementById('amount');
        this.categoryInp = document.getElementById('category');
        this.dateInp = document.getElementById('date');
        this.submitBtn = document.getElementById('submit-btn');

        this.init();
    }

    init() {
        // Set default date to today
        this.dateInp.value = new Date().toISOString().split('T')[0];
        
        // Display current month
        this.updateMonthDisplay();

        // Initialize dynamic categories
        this.typeInp.addEventListener('change', (e) => this.populateCategories(e.target.value));
        this.populateCategories(this.typeInp.value);

        // Event Listeners
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.searchInp.addEventListener('input', () => this.render());
        this.filterSel.addEventListener('change', () => this.render());

        // Event Delegation for Table Actions
        this.list.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            
            const id = btn.dataset.id;
            if (btn.classList.contains('btn-edit')) {
                this.editTransaction(id);
            } else if (btn.classList.contains('btn-delete')) {
                this.deleteTransaction(id);
            }
        });

        this.railItems.forEach((item) => {
            const month = parseInt(item.dataset.month);
            if (month === this.currentMonth) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }

            item.addEventListener('click', () => {
                const month = parseInt(item.dataset.month);
                this.railItems.forEach(ri => ri.classList.remove('active'));
                
                // Sync active class across desktop and mobile rails
                this.railItems.forEach(ri => {
                    if (parseInt(ri.dataset.month) === month) ri.classList.add('active');
                });

                this.currentMonth = month;
                this.updateMonthDisplay();
                this.render();
            });
        });

        this.render();
    }

    updateMonthDisplay() {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        const currentYear = new Date().getFullYear();
        if (this.monthDisplayEl) {
            this.monthDisplayEl.textContent = `${months[this.currentMonth]} ${currentYear}`;
        }
    }

    populateCategories(type) {
        const incomeCats = ['Salary', 'Freelance', 'Bonus', 'Investments', 'Others'];
        const expenseCats = ['Food', 'Transport', 'Rent', 'Bills', 'Entertainment', 'Medicine', 'Others'];
        const cats = type === 'income' ? incomeCats : expenseCats;
        
        this.categoryInp.innerHTML = '';
        cats.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = cat;
            // style dropdown option backgrounds
            opt.className = 'bg-[#18181b]'; 
            this.categoryInp.appendChild(opt);
        });
    }

    handleSubmit(e) {
        e.preventDefault();

        const transaction = {
            id: this.editingId || Date.now(),
            text: this.textInp.value.trim(),
            amount: parseFloat(this.amountInp.value) || 0,
            type: this.typeInp.value,
            category: this.categoryInp.value,
            date: this.dateInp.value
        };

        if (this.editingId) {
            this.transactions = this.transactions.map(t => String(t.id) === String(this.editingId) ? transaction : t);
            this.editingId = null;
            this.submitBtn.textContent = 'Add Transaction';
            this.submitBtn.classList.remove('bg-indigo-500', 'text-white');
            this.submitBtn.classList.add('bg-white', 'text-black');
        } else {
            this.transactions.push(transaction);
        }

        this.updateLocalStorage();
        this.render();
        this.form.reset();
        this.populateCategories(this.typeInp.value);
        this.dateInp.value = new Date().toISOString().split('T')[0];
    }

    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this record?')) {
            this.transactions = this.transactions.filter(t => String(t.id) !== String(id));
            this.updateLocalStorage();
            this.render();
        }
    }

    editTransaction(id) {
        const t = this.transactions.find(t => String(t.id) === String(id));
        if (!t) return;

        this.editingId = id;
        this.textInp.value = t.text;
        this.amountInp.value = t.amount;
        this.typeInp.value = t.type;
        this.populateCategories(t.type);
        this.categoryInp.value = t.category;
        this.dateInp.value = t.date;

        this.submitBtn.textContent = 'Update Entry';
        // Give it a blue styling when editing
        this.submitBtn.classList.add('bg-indigo-500', 'text-white');
        this.submitBtn.classList.remove('bg-white', 'text-black');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    updateLocalStorage() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    calculateTotals() {
        const income = this.transactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);

        const expense = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        const balance = income - expense;

        this.totalIncomeEl.textContent = `৳${income.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        this.totalExpenseEl.textContent = `৳${expense.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        this.balanceEl.textContent = `৳${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        
        // Monthly Summary based on currentMonth selection
        const currentYear = new Date().getFullYear();

        const monthlyTransactions = this.transactions.filter(t => {
            const d = new Date(t.date);
            return d.getMonth() === this.currentMonth && d.getFullYear() === currentYear;
        });

        const mIncome = monthlyTransactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);

        const mExpense = monthlyTransactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        this.monthIncomeEl.textContent = `৳${mIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        this.monthExpenseEl.textContent = `৳${mExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

        // Net Worth
        this.netWorthEl.textContent = `৳${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

        // Goal Logic
        const budgetGoal = mIncome > 0 ? mIncome : 5000;
        const spendingPercent = budgetGoal > 0 ? Math.min((mExpense / budgetGoal) * 100, 100) : 0;
        this.goalPercentEl.textContent = `${Math.round(spendingPercent)}%`;
        this.goalValuesEl.textContent = `৳${mExpense.toLocaleString()} / ৳${budgetGoal.toLocaleString()}`;
        this.goalBarEl.style.width = `${spendingPercent}%`;
        
        // Premium gradient logic for the goal bar
        if (spendingPercent > 90) {
            this.goalBarEl.className = `bg-gradient-to-r from-rose-500 to-red-600 h-full w-[${spendingPercent}%] rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(244,63,94,0.6)]`;
        } else if (spendingPercent > 70) {
            this.goalBarEl.className = `bg-gradient-to-r from-amber-400 to-orange-500 h-full w-[${spendingPercent}%] rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(245,158,11,0.6)]`;
        } else {
            this.goalBarEl.className = `bg-gradient-to-r from-indigo-500 to-purple-500 h-full w-[${spendingPercent}%] rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(99,102,241,0.6)]`;
        }
        
        this.updateTopSpendingsList();
    }

    updateTopSpendingsList() {
        const categorySpending = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const sortedCategories = Object.entries(categorySpending)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3); // Show top 3 now

        if (sortedCategories.length === 0) {
            this.topSpendingMiniEl.innerHTML = `
                <div class="flex items-center justify-between opacity-30">
                    <span class="text-[10px] uppercase font-bold tracking-widest">No data</span>
                    <span class="text-[10px] font-bold">৳0</span>
                </div>
            `;
            return;
        }

        const icons = {
            'Salary': 'fa-money-bill-wave',
            'Freelance': 'fa-laptop-code',
            'Bonus': 'fa-gift',
            'Investments': 'fa-chart-line',
            'Food': 'fa-utensils',
            'Transport': 'fa-car',
            'Rent': 'fa-home',
            'Bills': 'fa-file-invoice-dollar',
            'Entertainment': 'fa-film',
            'Medicine': 'fa-pills',
            'Others': 'fa-box'
        };

        this.topSpendingMiniEl.innerHTML = sortedCategories.map(([cat, amt]) => `
            <div class="flex items-center justify-between group">
                <div class="flex items-center gap-4">
                    <div class="w-10 h-10 flex items-center justify-center rounded-xl bg-black/40 border border-white/5 group-hover:border-indigo-500/50 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-all">
                        <i class="fas ${icons[cat] || 'fa-tag'} text-[12px] text-white"></i>
                    </div>
                    <span class="text-sm font-bold text-white/80">${cat}</span>
                </div>
                <span class="text-sm font-extrabold text-white/60 group-hover:text-white transition-colors">৳${amt.toLocaleString()}</span>
            </div>
        `).join('');
    }

    render() {
        const searchTerm = this.searchInp.value.toLowerCase();
        const filterType = this.filterSel.value;
        const currentYear = new Date().getFullYear();

        const filtered = this.transactions.filter(t => {
            const d = new Date(t.date);
            const matchesSearch = t.text.toLowerCase().includes(searchTerm) || t.category.toLowerCase().includes(searchTerm);
            const matchesFilter = filterType === 'all' || t.type === filterType;
            const matchesMonth = d.getUTCMonth() === this.currentMonth && d.getUTCFullYear() === currentYear;
            return matchesSearch && matchesFilter && matchesMonth;
        });

        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

        this.list.innerHTML = '';
        
        if (filtered.length === 0) {
            this.noDataEl.classList.remove('hidden');
        } else {
            this.noDataEl.classList.add('hidden');
            filtered.forEach(t => {
                this.list.appendChild(this.createRow(t));
            });
        }

        this.calculateTotals();
        this.updateChart();
    }

    createRow(t) {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-white/[0.03] transition-colors group border-b border-transparent hover:border-white/5';
        
        const isIncome = t.type === 'income';
        
        tr.innerHTML = `
            <td class="px-4 py-4 text-[11px] text-brand-muted font-bold whitespace-nowrap align-middle border-r border-transparent group-hover:border-white/5 transition-colors">
                ${this.formatDate(t.date)}
            </td>
            <td class="px-4 py-4 align-middle">
                <div class="text-sm font-bold text-white truncate max-w-[120px] sm:max-w-[180px]" title="${t.text}">${t.text}</div>
                <div class="text-[9px] font-extrabold uppercase tracking-widest text-brand-muted mt-1.5">${t.category}</div>
            </td>
            <td class="px-4 py-4 text-sm font-extrabold text-right ${isIncome ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]' : 'text-rose-400 drop-shadow-[0_0_8px_rgba(251,113,133,0.3)]'} whitespace-nowrap align-middle">
                ${isIncome ? '+' : '-'}৳${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </td>
            <td class="w-24 px-2 py-4 align-middle">
                <div class="flex justify-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button type="button" data-id="${t.id}" class="btn-edit w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/5 hover:bg-indigo-500 hover:border-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] hover:text-white transition-all text-brand-muted cursor-pointer" title="Edit">
                        <i class="fas fa-pen text-[10px] pointer-events-none"></i>
                    </button>
                    <button type="button" data-id="${t.id}" class="btn-delete w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/5 hover:bg-rose-500 hover:border-rose-500 hover:shadow-[0_0_15px_rgba(244,63,94,0.5)] hover:text-white transition-all text-brand-muted cursor-pointer" title="Delete">
                        <i class="fas fa-trash text-[10px] pointer-events-none"></i>
                    </button>
                </div>
            </td>
        `;
        return tr;
    }

    formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
    }

    updateChart() {
        const expensesByCategory = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const categories = Object.keys(expensesByCategory);
        const amounts = Object.values(expensesByCategory);

        if (this.chart) {
            this.chart.destroy();
        }

        if (categories.length === 0) {
            this.chart = new Chart(this.chartCanvas, {
                type: 'doughnut',
                data: {
                    labels: ['No Data'],
                    datasets: [{
                        data: [1],
                        backgroundColor: ['rgba(255, 255, 255, 0.05)'],
                        borderColor: '#18181b',
                        borderWidth: 0
                    }]
                },
                options: {
                    cutout: '80%',
                    plugins: { legend: { display: false }, tooltip: { enabled: false } }
                }
            });
            return;
        }

        this.chart = new Chart(this.chartCanvas, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: amounts,
                    backgroundColor: [
                        '#6366f1', // Indigo
                        '#ec4899', // Pink
                        '#10b981', // Emerald
                        '#f59e0b', // Amber
                        '#06b6d4', // Cyan
                        '#8b5cf6', // Violet
                        '#f43f5e'  // Rose
                    ],
                    borderColor: '#18181b', // brand-surface
                    borderWidth: 6,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            color: '#a1a1aa',
                            font: { size: 11, weight: 'bold', family: "'Plus Jakarta Sans', sans-serif" },
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(9, 9, 11, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
                        bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: 'bold' },
                        padding: 16,
                        cornerRadius: 16,
                        displayColors: true,
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1,
                        callbacks: {
                            label: (context) => {
                                let label = context.label || '';
                                if (label) label += ': ';
                                if (context.parsed !== null) {
                                    label += '৳' + context.parsed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                                }
                                return label;
                            }
                        }
                    }
                },
                cutout: '80%'
            }
        });
    }
}

window.tracker = new FinanceTracker();
