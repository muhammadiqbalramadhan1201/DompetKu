package com.example.viewmodel

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.Budget
import com.example.data.BudgetProgress
import com.example.data.CategoryBreakdownItem
import com.example.data.CategoryCatalog
import com.example.data.DailyCashflow
import com.example.data.DailyTransactionGroup
import com.example.data.FinanceRepository
import com.example.data.MonthlyBarItem
import com.example.data.Transaction
import com.example.data.TransactionType
import com.example.data.UiState
import com.example.data.UserProfile
import com.example.data.Wallet
import com.example.data.WalletType
import com.example.util.DateUtilsId
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class FinanceDashboardState(
    val isLoading: Boolean = true,
    val errorMessage: String? = null,
    val hideBalance: Boolean = false,
    val wallets: List<Wallet> = emptyList(),
    val walletBalances: Map<String, Long> = emptyMap(),
    val totalBalance: Long = 0L,
    val selectedMonth: String = DateUtilsId.currentYearMonth(),
    val selectedWalletId: String = "ALL",
    val allTransactions: List<Transaction> = emptyList(),
    val filteredTransactions: List<Transaction> = emptyList(),
    val monthlyIncome: Long = 0L,
    val monthlyExpense: Long = 0L,
    val monthlyNet: Long = 0L,
    val prevMonthIncome: Long = 0L,
    val prevMonthExpense: Long = 0L,
    val trendExpenseCurrent: List<Float> = emptyList(),
    val trendExpensePrev: List<Float> = emptyList(),
    val trendIncomeCurrent: List<Float> = emptyList(),
    val trendIncomePrev: List<Float> = emptyList(),
    val expenseCategoryBreakdown: List<CategoryBreakdownItem> = emptyList(),
    val incomeCategoryBreakdown: List<CategoryBreakdownItem> = emptyList(),
    val groupedDailyTransactions: List<DailyTransactionGroup> = emptyList(),
    val calendarDailyTotals: Map<Int, DailyCashflow> = emptyMap(),
    val monthlyBars: List<MonthlyBarItem> = emptyList(),
    val allBudgets: List<Budget> = emptyList(),
    val activeBudgetProgress: List<BudgetProgress> = emptyList(),
    val prevMonthBudgets: List<Budget> = emptyList(),
    val totalBudgetLimit: Long = 0L,
    val totalBudgetSpent: Long = 0L,
    val budgetAlerts: List<BudgetProgress> = emptyList()
)

class FinanceViewModel(
    private val repository: FinanceRepository,
    private val currentUserId: String,
    initialDisplayName: String
) : ViewModel() {

    private val _selectedMonth = MutableStateFlow(DateUtilsId.currentYearMonth())
    val selectedMonth: StateFlow<String> = _selectedMonth.asStateFlow()

    private val _selectedWalletId = MutableStateFlow("ALL")
    val selectedWalletId: StateFlow<String> = _selectedWalletId.asStateFlow()

    private val _messages = MutableSharedFlow<String>(extraBufferCapacity = 4)
    val messages: SharedFlow<String> = _messages.asSharedFlow()

    private val _isSaving = MutableStateFlow(false)
    val isSaving: StateFlow<Boolean> = _isSaving.asStateFlow()

    private val _localHideBalance = MutableStateFlow<Boolean?>(null)

    private val profileState: StateFlow<UiState<UserProfile?>> =
        repository.observeProfile(currentUserId)
            .map<UserProfile?, UiState<UserProfile?>> { UiState.Success(it) }
            .catch { error -> emit(unwrapToErrorState(error, "Gagal memuat profil")) }
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS), UiState.Loading)

    private val walletsState: StateFlow<UiState<List<Wallet>>> =
        repository.observeWallets(currentUserId)
            .map<List<Wallet>, UiState<List<Wallet>>> { UiState.Success(it) }
            .catch { error -> emit(unwrapToErrorState(error, "Gagal memuat dompet")) }
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS), UiState.Loading)

    private val transactionsState: StateFlow<UiState<List<Transaction>>> =
        repository.observeTransactions(currentUserId)
            .map<List<Transaction>, UiState<List<Transaction>>> { UiState.Success(it) }
            .catch { error -> emit(unwrapToErrorState(error, "Gagal memuat transaksi")) }
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS), UiState.Loading)

    private val budgetsState: StateFlow<UiState<List<Budget>>> =
        repository.observeBudgets(currentUserId)
            .map<List<Budget>, UiState<List<Budget>>> { UiState.Success(it) }
            .catch { error -> emit(unwrapToErrorState(error, "Gagal memuat anggaran")) }
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS), UiState.Loading)

    private data class StreamsBundle(
        val profile: UiState<UserProfile?>,
        val wallets: UiState<List<Wallet>>,
        val transactions: UiState<List<Transaction>>,
        val budgets: UiState<List<Budget>>
    )

    private val streamsBundle = combine(
        profileState,
        walletsState,
        transactionsState,
        budgetsState
    ) { profile, wallets, transactions, budgets ->
        StreamsBundle(profile, wallets, transactions, budgets)
    }

    val dashboardState: StateFlow<FinanceDashboardState> = combine(
        streamsBundle,
        _selectedMonth,
        _selectedWalletId,
        _localHideBalance
    ) { bundle, month, walletId, localHide ->
        val isLoading = bundle.wallets is UiState.Loading ||
            bundle.transactions is UiState.Loading ||
            bundle.budgets is UiState.Loading

        val firstError = listOfNotNull(
            (bundle.wallets as? UiState.Error)?.message,
            (bundle.transactions as? UiState.Error)?.message,
            (bundle.budgets as? UiState.Error)?.message,
        ).firstOrNull()

        val profile = (bundle.profile as? UiState.Success)?.data
        val wallets = (bundle.wallets as? UiState.Success)?.data.orEmpty()
        val allTx = (bundle.transactions as? UiState.Success)?.data.orEmpty()
        val allBudgets = (bundle.budgets as? UiState.Success)?.data.orEmpty()

        val hideBalance = localHide ?: (profile?.hideBalance ?: false)

        // Ensure selectedWalletId stays valid
        val effectiveWalletId = if (walletId != "ALL" && wallets.none { it.id == walletId }) {
            "ALL"
        } else walletId

        // Calculate reactive live balance per wallet
        val walletBalances = mutableMapOf<String, Long>()
        wallets.forEach { w -> walletBalances[w.id] = w.initialBalance }
        allTx.forEach { tx ->
            when (TransactionType.fromRaw(tx.type)) {
                TransactionType.EXPENSE -> {
                    walletBalances[tx.walletId] = (walletBalances[tx.walletId] ?: 0L) - tx.amount
                }
                TransactionType.INCOME -> {
                    walletBalances[tx.walletId] = (walletBalances[tx.walletId] ?: 0L) + tx.amount
                }
                TransactionType.TRANSFER -> {
                    walletBalances[tx.walletId] = (walletBalances[tx.walletId] ?: 0L) - tx.amount
                    if (tx.toWalletId.isNotBlank()) {
                        walletBalances[tx.toWalletId] = (walletBalances[tx.toWalletId] ?: 0L) + tx.amount
                    }
                }
            }
        }

        val totalBalance = wallets
            .filter { it.includeInTotal }
            .sumOf { walletBalances[it.id] ?: 0L }

        // Filter transactions for month & selected wallet
        val walletFilteredAll = if (effectiveWalletId == "ALL") {
            allTx
        } else {
            allTx.filter { it.walletId == effectiveWalletId || it.toWalletId == effectiveWalletId }
        }

        val monthTx = walletFilteredAll.filter { it.yearMonth == month }
        val prevMonth = DateUtilsId.shiftYearMonth(month, -1)
        val prevMonthTx = walletFilteredAll.filter { it.yearMonth == prevMonth }

        // Income/expense calculations respect wallet perspective on TRANSFER
        fun incomeFor(list: List<Transaction>): Long = list.sumOf { tx ->
            when (TransactionType.fromRaw(tx.type)) {
                TransactionType.INCOME -> tx.amount
                TransactionType.TRANSFER -> if (effectiveWalletId != "ALL" && tx.toWalletId == effectiveWalletId) tx.amount else 0L
                TransactionType.EXPENSE -> 0L
            }
        }

        fun expenseFor(list: List<Transaction>): Long = list.sumOf { tx ->
            when (TransactionType.fromRaw(tx.type)) {
                TransactionType.EXPENSE -> tx.amount
                TransactionType.TRANSFER -> if (effectiveWalletId != "ALL" && tx.walletId == effectiveWalletId) tx.amount else 0L
                TransactionType.INCOME -> 0L
            }
        }

        val monthlyIncome = incomeFor(monthTx)
        val monthlyExpense = expenseFor(monthTx)
        val prevMonthIncome = incomeFor(prevMonthTx)
        val prevMonthExpense = expenseFor(prevMonthTx)

        // Cumulative daily trend curves
        val daysInCur = DateUtilsId.daysInMonth(month)
        val daysInPrev = DateUtilsId.daysInMonth(prevMonth)
        val currentDayLimit = DateUtilsId.currentDayForMonth(month)

        val curDailyExp = LongArray(daysInCur + 1)
        val curDailyInc = LongArray(daysInCur + 1)
        monthTx.forEach { tx ->
            val d = DateUtilsId.dayOfMonth(tx.dateEpochMillis).coerceIn(1, daysInCur)
            when (TransactionType.fromRaw(tx.type)) {
                TransactionType.EXPENSE -> curDailyExp[d] += tx.amount
                TransactionType.INCOME -> curDailyInc[d] += tx.amount
                TransactionType.TRANSFER -> {
                    if (effectiveWalletId != "ALL") {
                        if (tx.walletId == effectiveWalletId) curDailyExp[d] += tx.amount
                        if (tx.toWalletId == effectiveWalletId) curDailyInc[d] += tx.amount
                    }
                }
            }
        }

        val prevDailyExp = LongArray(daysInPrev + 1)
        val prevDailyInc = LongArray(daysInPrev + 1)
        prevMonthTx.forEach { tx ->
            val d = DateUtilsId.dayOfMonth(tx.dateEpochMillis).coerceIn(1, daysInPrev)
            when (TransactionType.fromRaw(tx.type)) {
                TransactionType.EXPENSE -> prevDailyExp[d] += tx.amount
                TransactionType.INCOME -> prevDailyInc[d] += tx.amount
                TransactionType.TRANSFER -> {
                    if (effectiveWalletId != "ALL") {
                        if (tx.walletId == effectiveWalletId) prevDailyExp[d] += tx.amount
                        if (tx.toWalletId == effectiveWalletId) prevDailyInc[d] += tx.amount
                    }
                }
            }
        }

        fun cumulativeSeries(daily: LongArray, upToDay: Int): List<Float> {
            var running = 0L
            return (1..upToDay).map { d ->
                running += daily[d]
                running.toFloat()
            }
        }

        val calendarMap = (1..daysInCur).associateWith { d ->
            DailyCashflow(day = d, income = curDailyInc[d], expense = curDailyExp[d])
        }

        // Category breakdowns
        fun buildBreakdown(txList: List<Transaction>, targetType: TransactionType): List<CategoryBreakdownItem> {
            val matching = txList.filter { TransactionType.fromRaw(it.type) == targetType }
            val total = matching.sumOf { it.amount }.coerceAtLeast(1L)
            return matching.groupBy { it.categoryId }
                .map { (catId, items) ->
                    val sum = items.sumOf { it.amount }
                    CategoryBreakdownItem(
                        category = CategoryCatalog.get(catId),
                        amount = sum,
                        percentage = (sum.toFloat() / total.toFloat()).coerceIn(0f, 1f),
                        count = items.size
                    )
                }
                .sortedByDescending { it.amount }
        }

        val expenseBreakdown = buildBreakdown(monthTx, TransactionType.EXPENSE)
        val incomeBreakdown = buildBreakdown(monthTx, TransactionType.INCOME)

        // Daily grouped transactions
        val grouped = monthTx
            .groupBy { DateUtilsId.dayKeyMillis(it.dateEpochMillis) }
            .entries
            .sortedByDescending { it.key }
            .map { (dayMillis, list) ->
                val dayNet = incomeFor(list) - expenseFor(list)
                DailyTransactionGroup(
                    dateEpochMillis = dayMillis,
                    dayNumber = DateUtilsId.formatDayNumber(dayMillis),
                    titleLabel = DateUtilsId.formatDayHeaderTitle(dayMillis),
                    monthYearLabel = DateUtilsId.formatMonthYear(month),
                    netAmount = dayNet,
                    transactions = list.sortedByDescending { it.createdAt?.toDate()?.time ?: it.dateEpochMillis }
                )
            }

        // 6-month bar chart comparison
        val monthlyBars = (-5..0).map { offset ->
            val ym = DateUtilsId.shiftYearMonth(month, offset)
            val list = walletFilteredAll.filter { it.yearMonth == ym }
            MonthlyBarItem(
                yearMonth = ym,
                shortLabel = DateUtilsId.formatShortMonth(ym),
                income = incomeFor(list),
                expense = expenseFor(list)
            )
        }

        // Budget progress calculations for selected month & wallet filter
        val monthBudgets = allBudgets.filter { budget ->
            budget.yearMonth == month && (effectiveWalletId == "ALL" || budget.walletId == effectiveWalletId || budget.walletId == "ALL")
        }
        val prevBudgets = allBudgets.filter { budget ->
            budget.yearMonth == prevMonth && (effectiveWalletId == "ALL" || budget.walletId == effectiveWalletId || budget.walletId == "ALL")
        }
        val daysRemaining = DateUtilsId.daysRemainingInMonth(month)

        val progressList = monthBudgets.map { budget ->
            val spent = allTx.filter { tx ->
                tx.yearMonth == month &&
                    TransactionType.fromRaw(tx.type) == TransactionType.EXPENSE &&
                    (budget.walletId == "ALL" || tx.walletId == budget.walletId) &&
                    (budget.categoryId == "ALL" || tx.categoryId == budget.categoryId)
            }.sumOf { it.amount }
            val remaining = budget.limitAmount - spent
            val fraction = if (budget.limitAmount > 0L) (spent.toFloat() / budget.limitAmount.toFloat()) else 0f
            val dailySafe = if (remaining > 0L && daysRemaining > 0) remaining / daysRemaining else 0L
            BudgetProgress(
                budget = budget,
                spentAmount = spent,
                remainingAmount = remaining,
                fraction = fraction,
                dailySafeSpend = dailySafe,
                daysRemaining = daysRemaining,
                isOverBudget = spent > budget.limitAmount,
                isWarning = fraction >= 0.75f && spent <= budget.limitAmount
            )
        }.sortedWith(
            compareBy<BudgetProgress> { if (it.budget.categoryId == "ALL") 0 else 1 }
                .thenByDescending { it.fraction }
        )

        // Overall budget total: prefer "ALL" budget if present, otherwise sum category budgets
        val overallBudget = progressList.firstOrNull { it.budget.categoryId == "ALL" }
        val totalBudgetLimit = overallBudget?.budget?.limitAmount
            ?: progressList.sumOf { it.budget.limitAmount }
        val totalBudgetSpent = overallBudget?.spentAmount
            ?: progressList.sumOf { it.spentAmount }

        val alerts = progressList.filter { it.isOverBudget || it.isWarning }

        FinanceDashboardState(
            isLoading = isLoading,
            errorMessage = firstError,
            hideBalance = hideBalance,
            wallets = wallets,
            walletBalances = walletBalances,
            totalBalance = totalBalance,
            selectedMonth = month,
            selectedWalletId = effectiveWalletId,
            allTransactions = allTx,
            filteredTransactions = monthTx,
            monthlyIncome = monthlyIncome,
            monthlyExpense = monthlyExpense,
            monthlyNet = monthlyIncome - monthlyExpense,
            prevMonthIncome = prevMonthIncome,
            prevMonthExpense = prevMonthExpense,
            trendExpenseCurrent = cumulativeSeries(curDailyExp, currentDayLimit.coerceAtMost(daysInCur)),
            trendExpensePrev = cumulativeSeries(prevDailyExp, daysInPrev),
            trendIncomeCurrent = cumulativeSeries(curDailyInc, currentDayLimit.coerceAtMost(daysInCur)),
            trendIncomePrev = cumulativeSeries(prevDailyInc, daysInPrev),
            expenseCategoryBreakdown = expenseBreakdown,
            incomeCategoryBreakdown = incomeBreakdown,
            groupedDailyTransactions = grouped,
            calendarDailyTotals = calendarMap,
            monthlyBars = monthlyBars,
            allBudgets = allBudgets,
            activeBudgetProgress = progressList,
            prevMonthBudgets = prevBudgets,
            totalBudgetLimit = totalBudgetLimit,
            totalBudgetSpent = totalBudgetSpent,
            budgetAlerts = alerts
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MS),
        initialValue = FinanceDashboardState(isLoading = true)
    )

    init {
        viewModelScope.launch {
            repository.ensureUserProfile(initialDisplayName)
        }
    }

    fun selectMonth(yearMonth: String) {
        _selectedMonth.value = yearMonth
    }

    fun shiftMonth(delta: Int) {
        _selectedMonth.value = DateUtilsId.shiftYearMonth(_selectedMonth.value, delta)
    }

    fun selectWallet(walletId: String) {
        _selectedWalletId.value = walletId
    }

    fun toggleHideBalance() {
        val next = !dashboardState.value.hideBalance
        _localHideBalance.value = next
        viewModelScope.launch {
            val result = repository.updateHideBalance(next)
            if (result.isFailure) {
                _localHideBalance.value = null
                _messages.tryEmit("Gagal menyimpan preferensi tampilan saldo.")
            }
        }
    }

    fun createStarterWallets() {
        if (_isSaving.value) return
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.createStarterWallets()
            _isSaving.value = false
            result.onSuccess {
                _messages.tryEmit("3 dompet awal siap digunakan!")
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal membuat dompet awal.")
            }
        }
    }

    fun saveWallet(
        existingId: String?,
        name: String,
        initialBalance: Long,
        iconKey: String,
        colorHex: String,
        walletType: WalletType,
        includeInTotal: Boolean,
        onComplete: () -> Unit = {}
    ) {
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.saveWallet(
                existingId = existingId,
                name = name,
                initialBalance = initialBalance,
                iconKey = iconKey,
                colorHex = colorHex,
                walletType = walletType,
                includeInTotal = includeInTotal
            )
            _isSaving.value = false
            result.onSuccess {
                _messages.tryEmit(if (existingId == null) "Dompet berhasil ditambahkan" else "Dompet diperbarui")
                onComplete()
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal menyimpan dompet.")
            }
        }
    }

    fun deleteWallet(walletId: String, onComplete: () -> Unit = {}) {
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.deleteWallet(walletId)
            _isSaving.value = false
            result.onSuccess {
                if (_selectedWalletId.value == walletId) {
                    _selectedWalletId.value = "ALL"
                }
                _messages.tryEmit("Dompet dihapus")
                onComplete()
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal menghapus dompet.")
            }
        }
    }

    fun saveTransaction(
        existingId: String?,
        type: TransactionType,
        amount: Long,
        walletId: String,
        toWalletId: String?,
        categoryId: String,
        note: String,
        dateEpochMillis: Long,
        onComplete: () -> Unit = {}
    ) {
        val ym = DateUtilsId.yearMonthFromMillis(dateEpochMillis)
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.saveTransaction(
                existingId = existingId,
                type = type,
                amount = amount,
                walletId = walletId,
                toWalletId = toWalletId,
                categoryId = categoryId,
                note = note,
                dateEpochMillis = dateEpochMillis,
                yearMonth = ym
            )
            _isSaving.value = false
            result.onSuccess {
                _selectedMonth.value = ym
                _messages.tryEmit(if (existingId == null) "Transaksi tersimpan" else "Transaksi diperbarui")
                onComplete()
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal menyimpan transaksi.")
            }
        }
    }

    fun deleteTransaction(transactionId: String, onComplete: () -> Unit = {}) {
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.deleteTransaction(transactionId)
            _isSaving.value = false
            result.onSuccess {
                _messages.tryEmit("Transaksi dihapus")
                onComplete()
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal menghapus transaksi.")
            }
        }
    }

    fun saveBudget(
        existingId: String?,
        categoryId: String,
        walletId: String,
        limitAmount: Long,
        yearMonth: String,
        repeatMonthly: Boolean,
        onComplete: () -> Unit = {}
    ) {
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.saveBudget(
                existingId = existingId,
                categoryId = categoryId,
                walletId = walletId,
                limitAmount = limitAmount,
                yearMonth = yearMonth,
                repeatMonthly = repeatMonthly
            )
            _isSaving.value = false
            result.onSuccess {
                _messages.tryEmit(if (existingId == null) "Anggaran bulanan dibuat" else "Anggaran diperbarui")
                onComplete()
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal menyimpan anggaran.")
            }
        }
    }

    fun deleteBudget(budgetId: String, onComplete: () -> Unit = {}) {
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.deleteBudget(budgetId)
            _isSaving.value = false
            result.onSuccess {
                _messages.tryEmit("Anggaran dihapus")
                onComplete()
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal menghapus anggaran.")
            }
        }
    }

    fun copyBudgetsFromPreviousMonth() {
        val state = dashboardState.value
        val prevBudgets = state.prevMonthBudgets
        if (prevBudgets.isEmpty()) {
            _messages.tryEmit("Tidak ada anggaran di bulan sebelumnya.")
            return
        }
        val existingKeys = state.activeBudgetProgress
            .map { "${it.budget.categoryId}|${it.budget.walletId}" }
            .toSet()
        val toCopy = prevBudgets.filter { "${it.categoryId}|${it.walletId}" !in existingKeys }
        if (toCopy.isEmpty()) {
            _messages.tryEmit("Semua anggaran bulan lalu sudah disalin.")
            return
        }
        viewModelScope.launch {
            _isSaving.value = true
            val result = repository.copyBudgetsToMonth(toCopy, state.selectedMonth)
            _isSaving.value = false
            result.onSuccess { count ->
                _messages.tryEmit("$count anggaran disalin ke ${DateUtilsId.formatMonthYear(state.selectedMonth)}")
            }.onFailure {
                _messages.tryEmit(it.localizedMessage ?: "Gagal menyalin anggaran.")
            }
        }
    }

    private fun unwrapToErrorState(error: Throwable, fallback: String): UiState.Error {
        val firestoreError = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreError == null && error is CancellationException) throw error
        val rootError = firestoreError ?: error
        Log.w(TAG, fallback, rootError)
        return UiState.Error(rootError.message ?: fallback)
    }

    private companion object {
        const val TAG = "FinanceVM"
        const val STOP_TIMEOUT_MS = 5000L
    }
}
