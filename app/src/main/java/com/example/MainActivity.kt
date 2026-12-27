package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PieChart
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.PieChart
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.example.auth.attemptAutoSignIn
import com.example.auth.signOutUser
import com.example.data.FinanceRepository
import com.example.data.Transaction
import com.example.data.TransactionType
import com.example.ui.components.BudgetAlertsSheet
import com.example.ui.components.DompetKuBottomBar
import com.example.ui.components.SearchTransactionsSheet
import com.example.ui.screens.AccountScreen
import com.example.ui.screens.AddTransactionScreen
import com.example.ui.screens.AuthScreen
import com.example.ui.screens.BudgetsScreen
import com.example.ui.screens.OverviewScreen
import com.example.ui.screens.ReportsScreen
import com.example.ui.screens.TransactionsScreen
import com.example.ui.screens.WalletsScreen
import com.example.ui.theme.DompetKuTheme
import com.example.viewmodel.FinanceViewModel
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore

const val ROUTE_OVERVIEW = "overview"
const val ROUTE_TRANSACTIONS = "transactions"
const val ROUTE_BUDGETS = "budgets"
const val ROUTE_ACCOUNT = "account"
const val ROUTE_WALLETS = "wallets"
const val ROUTE_REPORTS = "reports"

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            DompetKuTheme {
                DompetKuApp()
            }
        }
    }
}

@Composable
private fun DompetKuApp() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    var currentUser by remember { mutableStateOf<FirebaseUser?>(Firebase.auth.currentUser) }

    DisposableEffect(Unit) {
        val listener = FirebaseAuth.AuthStateListener { auth ->
            currentUser = auth.currentUser
        }
        Firebase.auth.addAuthStateListener(listener)
        onDispose {
            Firebase.auth.removeAuthStateListener(listener)
        }
    }

    LaunchedEffect(Unit) {
        if (Firebase.auth.currentUser == null) {
            attemptAutoSignIn(
                context = context,
                credentialManager = credentialManager,
                onAuthSuccess = { currentUser = Firebase.auth.currentUser },
                onUnauthenticated = { /* Stay on AuthScreen */ },
                scope = scope
            )
        }
    }

    val user = currentUser
    if (user == null) {
        AuthScreen(onAuthSuccess = { currentUser = Firebase.auth.currentUser })
    } else {
        key(user.uid) {
            AuthenticatedFinanceApp(
                user = user,
                onSignOut = {
                    signOutUser(
                        credentialManager = credentialManager,
                        scope = scope,
                        onSignOutComplete = { currentUser = null }
                    )
                }
            )
        }
    }
}

@Composable
private fun AuthenticatedFinanceApp(
    user: FirebaseUser,
    onSignOut: () -> Unit
) {
    val uid = user.uid
    val displayName = user.displayName.orEmpty()
    val email = user.email.orEmpty()
    val photoUrl = user.photoUrl?.toString()

    val financeViewModel: FinanceViewModel = viewModel(
        key = uid,
        factory = viewModelFactory {
            initializer {
                val app = checkNotNull(this[APPLICATION_KEY]) {
                    "APPLICATION_KEY missing from CreationExtras"
                }
                val databaseId = app.getString(R.string.firestore_database_id)
                val db = FirebaseFirestore.getInstance(databaseId)
                FinanceViewModel(
                    repository = FinanceRepository(db),
                    currentUserId = uid,
                    initialDisplayName = displayName
                )
            }
        }
    )

    val state by financeViewModel.dashboardState.collectAsStateWithLifecycle()
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route ?: ROUTE_OVERVIEW
    val snackbarHostState = remember { SnackbarHostState() }

    var showAddTx by remember { mutableStateOf(false) }
    var editingTransaction by remember { mutableStateOf<Transaction?>(null) }
    var addTxInitialType by remember { mutableStateOf(TransactionType.EXPENSE) }
    var showSearchSheet by remember { mutableStateOf(false) }
    var showAlertsSheet by remember { mutableStateOf(false) }

    LaunchedEffect(financeViewModel) {
        financeViewModel.messages.collect { message ->
            snackbarHostState.showSnackbar(message)
        }
    }

    val topLevelRoutes = remember {
        setOf(ROUTE_OVERVIEW, ROUTE_TRANSACTIONS, ROUTE_BUDGETS, ROUTE_ACCOUNT)
    }
    val showBottomChrome = currentRoute in topLevelRoutes

    fun navigateTopLevel(route: String) {
        navController.navigate(route) {
            popUpTo(ROUTE_OVERVIEW) { saveState = true }
            launchSingleTop = true
            restoreState = true
        }
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val isExpanded = maxWidth >= 600.dp

        Row(modifier = Modifier.fillMaxSize()) {
            if (isExpanded && showBottomChrome) {
                NavigationRail(
                    containerColor = MaterialTheme.colorScheme.surface,
                    header = {
                        FloatingActionButton(
                            onClick = {
                                editingTransaction = null
                                addTxInitialType = TransactionType.EXPENSE
                                showAddTx = true
                            },
                            containerColor = MaterialTheme.colorScheme.primary,
                            contentColor = Color.White
                        ) {
                            Icon(Icons.Filled.Add, contentDescription = "Tambah transaksi")
                        }
                    }
                ) {
                    NavigationRailItem(
                        selected = currentRoute == ROUTE_OVERVIEW,
                        onClick = { navigateTopLevel(ROUTE_OVERVIEW) },
                        icon = {
                            Icon(
                                if (currentRoute == ROUTE_OVERVIEW) Icons.Filled.Home else Icons.Outlined.Home,
                                contentDescription = "Ringkasan"
                            )
                        },
                        label = { Text("Ringkasan") }
                    )
                    NavigationRailItem(
                        selected = currentRoute == ROUTE_TRANSACTIONS,
                        onClick = { navigateTopLevel(ROUTE_TRANSACTIONS) },
                        icon = {
                            Icon(
                                if (currentRoute == ROUTE_TRANSACTIONS) Icons.Filled.AccountBalanceWallet else Icons.Outlined.AccountBalanceWallet,
                                contentDescription = "Transaksi"
                            )
                        },
                        label = { Text("Transaksi") }
                    )
                    NavigationRailItem(
                        selected = currentRoute == ROUTE_BUDGETS,
                        onClick = { navigateTopLevel(ROUTE_BUDGETS) },
                        icon = {
                            Icon(
                                if (currentRoute == ROUTE_BUDGETS) Icons.Filled.PieChart else Icons.Outlined.PieChart,
                                contentDescription = "Anggaran"
                            )
                        },
                        label = { Text("Anggaran") }
                    )
                    NavigationRailItem(
                        selected = currentRoute == ROUTE_ACCOUNT,
                        onClick = { navigateTopLevel(ROUTE_ACCOUNT) },
                        icon = {
                            Icon(
                                if (currentRoute == ROUTE_ACCOUNT) Icons.Filled.Person else Icons.Outlined.Person,
                                contentDescription = "Akun"
                            )
                        },
                        label = { Text("Akun") }
                    )
                }
            }

            Scaffold(
                modifier = Modifier.weight(1f),
                containerColor = MaterialTheme.colorScheme.background,
                snackbarHost = { SnackbarHost(snackbarHostState) },
                bottomBar = {
                    if (!isExpanded && showBottomChrome) {
                        DompetKuBottomBar(
                            currentRoute = currentRoute,
                            onNavigate = { navigateTopLevel(it) },
                            onAddClick = {
                                editingTransaction = null
                                addTxInitialType = TransactionType.EXPENSE
                                showAddTx = true
                            }
                        )
                    }
                }
            ) { innerPadding ->
                NavHost(
                    navController = navController,
                    startDestination = ROUTE_OVERVIEW,
                    modifier = Modifier.padding(
                        bottom = if (showBottomChrome) innerPadding.calculateBottomPadding() else 0.dp
                    )
                ) {
                    composable(ROUTE_OVERVIEW) {
                        Box(modifier = Modifier.statusBarsPadding()) {
                            OverviewScreen(
                                state = state,
                                onToggleHideBalance = { financeViewModel.toggleHideBalance() },
                                onOpenSearch = { showSearchSheet = true },
                                onOpenAlerts = { showAlertsSheet = true },
                                onOpenWallets = { navController.navigate(ROUTE_WALLETS) },
                                onOpenReports = { navController.navigate(ROUTE_REPORTS) },
                                onOpenBudgets = { navigateTopLevel(ROUTE_BUDGETS) },
                                onCreateStarterWallets = { financeViewModel.createStarterWallets() },
                                onWalletClick = { walletId ->
                                    financeViewModel.selectWallet(walletId)
                                    navigateTopLevel(ROUTE_TRANSACTIONS)
                                }
                            )
                        }
                    }

                    composable(ROUTE_TRANSACTIONS) {
                        Box(modifier = Modifier.statusBarsPadding()) {
                            TransactionsScreen(
                                state = state,
                                onSelectMonth = { financeViewModel.selectMonth(it) },
                                onSelectWallet = { financeViewModel.selectWallet(it) },
                                onOpenWallets = { navController.navigate(ROUTE_WALLETS) },
                                onOpenReports = { navController.navigate(ROUTE_REPORTS) },
                                onOpenSearch = { showSearchSheet = true },
                                onTransactionClick = { tx ->
                                    editingTransaction = tx
                                    addTxInitialType = TransactionType.fromRaw(tx.type)
                                    showAddTx = true
                                }
                            )
                        }
                    }

                    composable(ROUTE_BUDGETS) {
                        Box(modifier = Modifier.statusBarsPadding()) {
                            BudgetsScreen(
                                state = state,
                                onSelectWallet = { financeViewModel.selectWallet(it) },
                                onShiftMonth = { financeViewModel.shiftMonth(it) },
                                onOpenWallets = { navController.navigate(ROUTE_WALLETS) },
                                onSaveBudget = { id, catId, wId, limit, ym, repeat ->
                                    financeViewModel.saveBudget(id, catId, wId, limit, ym, repeat)
                                },
                                onDeleteBudget = { financeViewModel.deleteBudget(it) },
                                onCopyFromPreviousMonth = { financeViewModel.copyBudgetsFromPreviousMonth() }
                            )
                        }
                    }

                    composable(ROUTE_ACCOUNT) {
                        Box(modifier = Modifier.statusBarsPadding()) {
                            AccountScreen(
                                displayName = displayName,
                                email = email,
                                photoUrl = photoUrl,
                                state = state,
                                onOpenWallets = { navController.navigate(ROUTE_WALLETS) },
                                onOpenReports = { navController.navigate(ROUTE_REPORTS) },
                                onOpenBudgets = { navigateTopLevel(ROUTE_BUDGETS) },
                                onToggleHideBalance = { financeViewModel.toggleHideBalance() },
                                onSignOut = onSignOut
                            )
                        }
                    }

                    composable(ROUTE_WALLETS) {
                        WalletsScreen(
                            state = state,
                            onBack = { navController.popBackStack() },
                            onSaveWallet = { id, name, initBal, iconKey, colorHex, type, include ->
                                financeViewModel.saveWallet(id, name, initBal, iconKey, colorHex, type, include)
                            },
                            onDeleteWallet = { financeViewModel.deleteWallet(it) },
                            onCreateStarterWallets = { financeViewModel.createStarterWallets() },
                            onStartTransfer = {
                                editingTransaction = null
                                addTxInitialType = TransactionType.TRANSFER
                                showAddTx = true
                            }
                        )
                    }

                    composable(ROUTE_REPORTS) {
                        ReportsScreen(
                            state = state,
                            onBack = { navController.popBackStack() },
                            onShiftMonth = { financeViewModel.shiftMonth(it) },
                            onSelectWallet = { financeViewModel.selectWallet(it) },
                            onOpenWallets = { navController.navigate(ROUTE_WALLETS) }
                        )
                    }
                }
            }
        }
    }

    // Full-screen Add / Edit Transaction Modal
    if (showAddTx) {
        AddTransactionScreen(
            existing = editingTransaction,
            initialType = addTxInitialType,
            defaultWalletId = state.selectedWalletId,
            wallets = state.wallets,
            walletBalances = state.walletBalances,
            hideBalance = state.hideBalance,
            onSave = { existingId, type, amount, walletId, toWalletId, categoryId, note, dateMillis ->
                financeViewModel.saveTransaction(
                    existingId = existingId,
                    type = type,
                    amount = amount,
                    walletId = walletId,
                    toWalletId = toWalletId,
                    categoryId = categoryId,
                    note = note,
                    dateEpochMillis = dateMillis,
                    onComplete = {
                        showAddTx = false
                        editingTransaction = null
                    }
                )
            },
            onDelete = editingTransaction?.let { tx ->
                { id ->
                    financeViewModel.deleteTransaction(id) {
                        showAddTx = false
                        editingTransaction = null
                    }
                }
            },
            onOpenWallets = {
                showAddTx = false
                editingTransaction = null
                navController.navigate(ROUTE_WALLETS)
            },
            onClose = {
                showAddTx = false
                editingTransaction = null
            }
        )
    }

    if (showSearchSheet) {
        SearchTransactionsSheet(
            transactions = state.allTransactions,
            wallets = state.wallets,
            hideBalance = state.hideBalance,
            onTransactionClick = { tx ->
                editingTransaction = tx
                addTxInitialType = TransactionType.fromRaw(tx.type)
                showAddTx = true
            },
            onDismiss = { showSearchSheet = false }
        )
    }

    if (showAlertsSheet) {
        BudgetAlertsSheet(
            alerts = state.budgetAlerts,
            hideBalance = state.hideBalance,
            onOpenBudgets = { navigateTopLevel(ROUTE_BUDGETS) },
            onDismiss = { showAlertsSheet = false }
        )
    }
}
