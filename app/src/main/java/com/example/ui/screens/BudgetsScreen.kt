package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.MoreHoriz
import androidx.compose.material.icons.outlined.UnfoldMore
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalInspectionMode
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.example.R
import com.example.data.Budget
import com.example.data.BudgetProgress
import com.example.data.CategoryCatalog
import com.example.ui.components.CategoryBadge
import com.example.ui.components.CategoryPickerSheet
import com.example.ui.components.MonthSwitcherRow
import com.example.ui.components.WalletFilterChip
import com.example.ui.components.WalletPickerSheet
import com.example.ui.theme.ExpenseCoral
import com.example.ui.theme.WarningAmber
import com.example.util.CurrencyFormatter
import com.example.util.DateUtilsId
import com.example.viewmodel.FinanceDashboardState
import kotlin.math.roundToInt

@Composable
fun BudgetsScreen(
    state: FinanceDashboardState,
    onSelectWallet: (String) -> Unit,
    onShiftMonth: (Int) -> Unit,
    onOpenWallets: () -> Unit,
    onSaveBudget: (existingId: String?, categoryId: String, walletId: String, limitAmount: Long, yearMonth: String, repeatMonthly: Boolean) -> Unit,
    onDeleteBudget: (String) -> Unit,
    onCopyFromPreviousMonth: () -> Unit,
    modifier: Modifier = Modifier
) {
    var showWalletPicker by remember { mutableStateOf(false) }
    var showOverflow by remember { mutableStateOf(false) }
    var editingBudget by remember { mutableStateOf<Budget?>(null) }
    var showBudgetSheet by remember { mutableStateOf(false) }

    val walletMap = remember(state.wallets) { state.wallets.associateBy { it.id } }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        // Header matching Reference Screenshot 2
        Surface(
            color = MaterialTheme.colorScheme.surface,
            shadowElevation = 1.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 18.dp, end = 6.dp, top = 8.dp, bottom = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = stringResource(R.string.running_budget),
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.weight(1f)
                    )
                    WalletFilterChip(
                        selectedWalletId = state.selectedWalletId,
                        wallets = state.wallets,
                        onClick = { showWalletPicker = true }
                    )
                    Box {
                        IconButton(
                            onClick = { showOverflow = true },
                            modifier = Modifier.testTag("budget_menu_button")
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.MoreHoriz,
                                contentDescription = stringResource(R.string.cd_more_options),
                                tint = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        DropdownMenu(
                            expanded = showOverflow,
                            onDismissRequest = { showOverflow = false }
                        ) {
                            DropdownMenuItem(
                                text = { Text("Buat anggaran baru") },
                                leadingIcon = { Icon(Icons.Outlined.Add, contentDescription = null) },
                                onClick = {
                                    showOverflow = false
                                    editingBudget = null
                                    showBudgetSheet = true
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("Salin dari bulan lalu") },
                                leadingIcon = { Icon(Icons.Outlined.ContentCopy, contentDescription = null) },
                                onClick = {
                                    showOverflow = false
                                    onCopyFromPreviousMonth()
                                }
                            )
                        }
                    }
                }
                HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.5f))
                MonthSwitcherRow(
                    yearMonth = state.selectedMonth,
                    onPrevMonth = { onShiftMonth(-1) },
                    onNextMonth = { onShiftMonth(1) },
                    modifier = Modifier.padding(horizontal = 8.dp)
                )
            }
        }

        if (state.activeBudgetProgress.isEmpty()) {
            // Empty State matching Reference Screenshot 2
            val previewPainter = if (LocalInspectionMode.current) {
                painterResource(R.drawable.img_empty_budget)
            } else null

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 32.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                AsyncImage(
                    model = R.drawable.img_empty_budget,
                    contentDescription = stringResource(R.string.cd_empty_budget),
                    placeholder = previewPainter,
                    error = previewPainter,
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.size(168.dp)
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = stringResource(R.string.no_budget_title),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onBackground,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = stringResource(R.string.no_budget_desc),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(26.dp))
                Button(
                    onClick = {
                        editingBudget = null
                        showBudgetSheet = true
                    },
                    shape = RoundedCornerShape(50),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.primary,
                        contentColor = Color.White
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .testTag("create_budget_button")
                ) {
                    Text(
                        text = stringResource(R.string.create_budget),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                }

                if (state.prevMonthBudgets.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(12.dp))
                    OutlinedButton(
                        onClick = onCopyFromPreviousMonth,
                        shape = RoundedCornerShape(50),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.ContentCopy,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Salin ${state.prevMonthBudgets.size} anggaran bulan lalu")
                    }
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Hero Total Budget Summary Card
                item {
                    val limit = state.totalBudgetLimit.coerceAtLeast(1L)
                    val spent = state.totalBudgetSpent
                    val remaining = state.totalBudgetLimit - spent
                    val fraction = (spent.toFloat() / limit.toFloat()).coerceIn(0f, 1f)
                    val daysLeft = DateUtilsId.daysRemainingInMonth(state.selectedMonth)
                    val safeDaily = if (remaining > 0 && daysLeft > 0) remaining / daysLeft else 0L
                    val barColor = when {
                        spent > limit -> ExpenseCoral
                        fraction >= 0.75f -> WarningAmber
                        else -> MaterialTheme.colorScheme.primary
                    }

                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(20.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = if (remaining >= 0) "Sisa yang dapat dibelanjakan" else "Melebihi anggaran",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = CurrencyFormatter.formatRupiah(
                                    if (remaining >= 0) remaining else -remaining,
                                    masked = state.hideBalance
                                ),
                                style = MaterialTheme.typography.displaySmall,
                                color = if (remaining >= 0) MaterialTheme.colorScheme.primary else ExpenseCoral,
                                fontWeight = FontWeight.ExtraBold
                            )
                            Spacer(modifier = Modifier.height(14.dp))
                            LinearProgressIndicator(
                                progress = { fraction },
                                color = barColor,
                                trackColor = MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(10.dp)
                                    .clip(RoundedCornerShape(50))
                            )
                            Spacer(modifier = Modifier.height(14.dp))
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column {
                                    Text(
                                        text = "Total Anggaran",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        text = CurrencyFormatter.formatRupiah(
                                            state.totalBudgetLimit,
                                            masked = state.hideBalance
                                        ),
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                                Column(horizontalAlignment = Alignment.End) {
                                    Text(
                                        text = "Terpakai (${(fraction * 100).roundToInt()}%)",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        text = CurrencyFormatter.formatRupiah(
                                            spent,
                                            masked = state.hideBalance
                                        ),
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = barColor
                                    )
                                }
                            }
                            if (daysLeft > 0) {
                                Spacer(modifier = Modifier.height(12.dp))
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        text = "Aman dibelanjakan: ${CurrencyFormatter.formatRupiah(safeDaily, masked = state.hideBalance)} / hari ($daysLeft hari tersisa)",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                                        textAlign = TextAlign.Center,
                                        modifier = Modifier.padding(vertical = 8.dp, horizontal = 10.dp)
                                    )
                                }
                            }
                        }
                    }
                }

                // Individual Budget Items
                items(state.activeBudgetProgress, key = { it.budget.id }) { item ->
                    BudgetProgressCard(
                        item = item,
                        walletName = if (item.budget.walletId == "ALL") "Semua Dompet"
                        else walletMap[item.budget.walletId]?.name ?: "Dompet",
                        hideBalance = state.hideBalance,
                        onClick = {
                            editingBudget = item.budget
                            showBudgetSheet = true
                        }
                    )
                }

                item {
                    OutlinedButton(
                        onClick = {
                            editingBudget = null
                            showBudgetSheet = true
                        },
                        shape = RoundedCornerShape(50),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp)
                            .testTag("add_another_budget_button")
                    ) {
                        Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Tambah anggaran kategori")
                    }
                }
            }
        }
    }

    if (showWalletPicker) {
        WalletPickerSheet(
            title = "Filter Dompet",
            wallets = state.wallets,
            walletBalances = state.walletBalances,
            selectedWalletId = state.selectedWalletId,
            includeAllOption = true,
            hideBalance = state.hideBalance,
            onSelect = onSelectWallet,
            onManageWallets = onOpenWallets,
            onDismiss = { showWalletPicker = false }
        )
    }

    if (showBudgetSheet) {
        BudgetEditorSheet(
            existing = editingBudget,
            defaultYearMonth = state.selectedMonth,
            defaultWalletId = state.selectedWalletId,
            wallets = state.wallets,
            walletBalances = state.walletBalances,
            hideBalance = state.hideBalance,
            onSave = { catId, wId, limit, ym, repeat ->
                onSaveBudget(editingBudget?.id, catId, wId, limit, ym, repeat)
                showBudgetSheet = false
            },
            onDelete = editingBudget?.let { b ->
                {
                    onDeleteBudget(b.id)
                    showBudgetSheet = false
                }
            },
            onDismiss = { showBudgetSheet = false }
        )
    }
}

@Composable
private fun BudgetProgressCard(
    item: BudgetProgress,
    walletName: String,
    hideBalance: Boolean,
    onClick: () -> Unit
) {
    val category = CategoryCatalog.get(item.budget.categoryId)
    val progressColor = when {
        item.isOverBudget -> ExpenseCoral
        item.isWarning -> WarningAmber
        else -> MaterialTheme.colorScheme.primary
    }
    val pct = (item.fraction * 100).roundToInt()

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        onClick = onClick,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                CategoryBadge(category = category, size = 40.dp)
                Spacer(modifier = Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = category.name,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = walletName,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = if (item.remainingAmount >= 0) "Sisa" else "Lebih",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = CurrencyFormatter.formatRupiah(
                            if (item.remainingAmount >= 0) item.remainingAmount else -item.remainingAmount,
                            masked = hideBalance
                        ),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = if (item.isOverBudget) ExpenseCoral else MaterialTheme.colorScheme.onSurface
                    )
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
            LinearProgressIndicator(
                progress = { item.fraction.coerceIn(0f, 1f) },
                color = progressColor,
                trackColor = MaterialTheme.colorScheme.surfaceVariant,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(RoundedCornerShape(50))
            )
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "${CurrencyFormatter.formatRupiah(item.spentAmount, masked = hideBalance)} / ${CurrencyFormatter.formatRupiah(item.budget.limitAmount, masked = hideBalance)}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = "$pct%",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = progressColor
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BudgetEditorSheet(
    existing: Budget?,
    defaultYearMonth: String,
    defaultWalletId: String,
    wallets: List<com.example.data.Wallet>,
    walletBalances: Map<String, Long>,
    hideBalance: Boolean,
    onSave: (categoryId: String, walletId: String, limitAmount: Long, yearMonth: String, repeatMonthly: Boolean) -> Unit,
    onDelete: (() -> Unit)?,
    onDismiss: () -> Unit
) {
    var categoryId by remember { mutableStateOf(existing?.categoryId ?: "ALL") }
    var walletId by remember { mutableStateOf(existing?.walletId ?: defaultWalletId) }
    var amountText by remember { mutableStateOf(existing?.limitAmount?.toString() ?: "") }
    var repeatMonthly by remember { mutableStateOf(existing?.repeatMonthly ?: true) }
    var showCategoryPicker by remember { mutableStateOf(false) }
    var showWalletPicker by remember { mutableStateOf(false) }
    var showDeleteConfirm by remember { mutableStateOf(false) }
    var errorText by remember { mutableStateOf<String?>(null) }

    val selectedCat = CategoryCatalog.get(categoryId)
    val selectedWalletName = if (walletId == "ALL") "Semua Dompet"
    else wallets.firstOrNull { it.id == walletId }?.name ?: "Semua Dompet"
    val allBudgetCats = remember { listOf(CategoryCatalog.allBudgetCategory) + CategoryCatalog.expenseCategories }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = MaterialTheme.colorScheme.surface
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = if (existing == null) "Buat Anggaran Bulanan" else "Ubah Anggaran",
                    style = MaterialTheme.typography.titleLarge
                )
                if (onDelete != null) {
                    IconButton(onClick = { showDeleteConfirm = true }) {
                        Icon(
                            imageVector = Icons.Outlined.Delete,
                            contentDescription = stringResource(R.string.cd_delete),
                            tint = ExpenseCoral
                        )
                    }
                }
            }

            // Category row
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                onClick = { showCategoryPicker = true },
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    CategoryBadge(category = selectedCat, size = 38.dp)
                    Spacer(modifier = Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Kategori",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = selectedCat.name,
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                    Icon(Icons.Outlined.UnfoldMore, contentDescription = null)
                }
            }

            // Wallet row
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                onClick = { showWalletPicker = true },
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Dompet",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = selectedWalletName,
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                    Icon(Icons.Outlined.UnfoldMore, contentDescription = null)
                }
            }

            OutlinedTextField(
                value = amountText,
                onValueChange = { input ->
                    amountText = input.filter { it.isDigit() }.take(15)
                    errorText = null
                },
                label = { Text("Batas Anggaran (IDR)") },
                prefix = { Text("Rp ") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                singleLine = true,
                isError = errorText != null,
                supportingText = {
                    val v = amountText.toLongOrNull()
                    if (errorText != null) Text(errorText.orEmpty())
                    else if (v != null && v > 0) Text(CurrencyFormatter.formatRupiah(v))
                },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("budget_amount_input")
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Ulangi setiap bulan",
                        style = MaterialTheme.typography.titleSmall
                    )
                    Text(
                        text = "Memudahkan penyalinan ke bulan berikutnya",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Switch(checked = repeatMonthly, onCheckedChange = { repeatMonthly = it })
            }

            Button(
                onClick = {
                    val amt = amountText.toLongOrNull() ?: 0L
                    if (amt <= 0L) {
                        errorText = "Masukkan nominal lebih dari 0"
                        return@Button
                    }
                    onSave(categoryId, walletId, amt, existing?.yearMonth ?: defaultYearMonth, repeatMonthly)
                },
                shape = RoundedCornerShape(50),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("save_budget_button")
            ) {
                Text(
                    text = stringResource(R.string.save),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }

    if (showCategoryPicker) {
        CategoryPickerSheet(
            title = "Pilih Kategori Anggaran",
            categories = allBudgetCats,
            selectedCategoryId = categoryId,
            onSelect = { categoryId = it.id },
            onDismiss = { showCategoryPicker = false }
        )
    }

    if (showWalletPicker) {
        WalletPickerSheet(
            title = "Pilih Dompet Anggaran",
            wallets = wallets,
            walletBalances = walletBalances,
            selectedWalletId = walletId,
            includeAllOption = true,
            hideBalance = hideBalance,
            onSelect = { walletId = it },
            onDismiss = { showWalletPicker = false }
        )
    }

    if (showDeleteConfirm && onDelete != null) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("Hapus anggaran?") },
            text = { Text("Anggaran ini akan dihapus dari bulan ${DateUtilsId.formatMonthYear(existing?.yearMonth ?: defaultYearMonth)}.") },
            confirmButton = {
                TextButton(onClick = {
                    showDeleteConfirm = false
                    onDelete()
                }) {
                    Text(stringResource(R.string.delete), color = ExpenseCoral)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) {
                    Text(stringResource(R.string.cancel))
                }
            }
        )
    }
}
