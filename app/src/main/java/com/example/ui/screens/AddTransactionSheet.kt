package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Backspace
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.outlined.Notes
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.CalendarToday
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.SwapHoriz
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.CategoryCatalog
import com.example.data.Transaction
import com.example.data.TransactionType
import com.example.data.Wallet
import com.example.ui.components.CategoryBadge
import com.example.ui.components.CategoryPickerSheet
import com.example.ui.components.WalletAvatar
import com.example.ui.components.WalletPickerSheet
import com.example.ui.theme.ExpenseCoral
import com.example.ui.theme.IncomeBlue
import com.example.util.CurrencyFormatter
import com.example.util.DateUtilsId
import com.example.util.ExpressionEvaluator

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddTransactionScreen(
    existing: Transaction?,
    initialType: TransactionType,
    defaultWalletId: String,
    wallets: List<Wallet>,
    walletBalances: Map<String, Long>,
    hideBalance: Boolean,
    onSave: (
        existingId: String?,
        type: TransactionType,
        amount: Long,
        walletId: String,
        toWalletId: String?,
        categoryId: String,
        note: String,
        dateEpochMillis: Long
    ) -> Unit,
    onDelete: ((String) -> Unit)?,
    onOpenWallets: () -> Unit,
    onClose: () -> Unit
) {
    BackHandler { onClose() }

    var txType by remember {
        mutableStateOf(
            if (existing != null) TransactionType.fromRaw(existing.type) else initialType
        )
    }
    var walletId by remember {
        mutableStateOf(
            existing?.walletId?.takeIf { id -> wallets.any { it.id == id } }
                ?: defaultWalletId.takeIf { id -> id != "ALL" && wallets.any { it.id == id } }
                ?: wallets.firstOrNull()?.id.orEmpty()
        )
    }
    var toWalletId by remember {
        mutableStateOf(
            existing?.toWalletId?.takeIf { id -> wallets.any { it.id == id } && id != walletId }
                ?: wallets.firstOrNull { it.id != walletId }?.id.orEmpty()
        )
    }
    var categoryId by remember {
        mutableStateOf(
            existing?.categoryId ?: when (txType) {
                TransactionType.EXPENSE -> ""
                TransactionType.INCOME -> "gaji"
                TransactionType.TRANSFER -> "transfer"
            }
        )
    }
    var expression by remember { mutableStateOf(existing?.amount?.toString() ?: "") }
    var note by remember { mutableStateOf(existing?.note ?: "") }
    var dateMillis by remember { mutableLongStateOf(existing?.dateEpochMillis ?: DateUtilsId.todayStartMillis()) }
    var validationError by remember { mutableStateOf<String?>(null) }

    var showWalletPicker by remember { mutableStateOf(false) }
    var showToWalletPicker by remember { mutableStateOf(false) }
    var showCategoryPicker by remember { mutableStateOf(false) }
    var showDatePicker by remember { mutableStateOf(false) }
    var showDeleteConfirm by remember { mutableStateOf(false) }

    val selectedWallet = wallets.firstOrNull { it.id == walletId }
    val selectedToWallet = wallets.firstOrNull { it.id == toWalletId }
    val selectedCategory = if (categoryId.isNotBlank()) CategoryCatalog.get(categoryId) else null
    val hasOperator = remember(expression) { ExpressionEvaluator.hasOperator(expression) }
    val evaluatedAmount = remember(expression) { ExpressionEvaluator.evaluate(expression) ?: 0L }

    val canSave = evaluatedAmount > 0L &&
        walletId.isNotBlank() &&
        (txType != TransactionType.TRANSFER || (toWalletId.isNotBlank() && toWalletId != walletId))

    fun submitSave() {
        val amount = ExpressionEvaluator.evaluate(expression) ?: 0L
        if (wallets.isEmpty()) {
            validationError = "Buat dompet terlebih dahulu."
            return
        }
        if (walletId.isBlank()) {
            validationError = "Pilih dompet terlebih dahulu."
            return
        }
        if (txType == TransactionType.TRANSFER && (toWalletId.isBlank() || toWalletId == walletId)) {
            validationError = "Pilih dompet tujuan yang berbeda."
            return
        }
        if (amount <= 0L) {
            validationError = "Masukkan nominal lebih dari 0."
            return
        }
        val finalCat = when {
            txType == TransactionType.TRANSFER -> "transfer"
            categoryId.isNotBlank() -> categoryId
            txType == TransactionType.INCOME -> "gaji"
            else -> "jajan"
        }
        onSave(
            existing?.id,
            txType,
            amount,
            walletId,
            if (txType == TransactionType.TRANSFER) toWalletId else null,
            finalCat,
            note,
            dateMillis
        )
    }

    fun appendKey(key: String) {
        validationError = null
        val ops = setOf("+", "-", "*", "/")
        when (key) {
            "C" -> expression = ""
            "DEL" -> if (expression.isNotEmpty()) expression = expression.dropLast(1)
            "EQ" -> {
                val res = ExpressionEvaluator.evaluate(expression) ?: 0L
                expression = if (res > 0L) res.toString() else ""
            }
            "000" -> {
                if (expression.isNotEmpty() && expression.last().isDigit() && expression.length < 22) {
                    expression += "000"
                }
            }
            "." -> {
                val lastSegment = expression.takeLastWhile { it.isDigit() || it == '.' }
                if (!lastSegment.contains('.')) {
                    expression += if (lastSegment.isEmpty()) "0." else "."
                }
            }
            in ops -> {
                if (expression.isEmpty()) return
                val last = expression.last().toString()
                expression = if (last in ops) {
                    expression.dropLast(1) + key
                } else {
                    expression + key
                }
            }
            else -> {
                if (expression.length < 24) {
                    expression = if (expression == "0") key else expression + key
                }
            }
        }
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.surface
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
        ) {
            // Top bar matching Reference Screenshot 4
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = onClose,
                    modifier = Modifier.testTag("close_add_tx_button")
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Close,
                        contentDescription = stringResource(R.string.cd_close),
                        tint = MaterialTheme.colorScheme.onSurface
                    )
                }
                Text(
                    text = if (existing == null) "Tambah transaksi" else "Edit transaksi",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier
                        .weight(1f)
                        .padding(start = 4.dp)
                )
                if (existing != null && onDelete != null) {
                    IconButton(
                        onClick = { showDeleteConfirm = true },
                        modifier = Modifier.testTag("delete_tx_button")
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Delete,
                            contentDescription = stringResource(R.string.cd_delete),
                            tint = ExpenseCoral
                        )
                    }
                }
            }

            // Segmented Tabs: Pengeluaran | Pemasukan | Transfer
            Surface(
                shape = RoundedCornerShape(50),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 6.dp)
                    .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(50))
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(3.dp)
                ) {
                    TransactionType.entries.forEach { t ->
                        val selected = txType == t
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height(44.dp)
                                .clip(RoundedCornerShape(50))
                                .background(
                                    if (selected) MaterialTheme.colorScheme.primaryContainer
                                    else Color.Transparent
                                )
                                .clickable {
                                    txType = t
                                    validationError = null
                                    if (t == TransactionType.TRANSFER) {
                                        categoryId = "transfer"
                                    } else if (categoryId == "transfer" ||
                                        CategoryCatalog.get(categoryId).type != t
                                    ) {
                                        categoryId = if (t == TransactionType.INCOME) "gaji" else ""
                                    }
                                }
                                .testTag("tx_type_${t.name.lowercase()}"),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = t.label,
                                style = MaterialTheme.typography.labelLarge,
                                fontSize = 13.sp,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer
                                else MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }

            // Scrollable Form Area
            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Wallet Row
                if (wallets.isEmpty()) {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.errorContainer,
                        onClick = onOpenWallets,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "Anda belum memiliki dompet. Ketuk di sini untuk membuat dompet.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            modifier = Modifier.padding(12.dp)
                        )
                    }
                } else {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .clickable { showWalletPicker = true }
                            .padding(vertical = 8.dp)
                            .testTag("tx_wallet_row"),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        if (selectedWallet != null) {
                            WalletAvatar(wallet = selectedWallet, size = 32.dp)
                        } else {
                            Icon(
                                imageVector = Icons.Outlined.AccountBalanceWallet,
                                contentDescription = null,
                                modifier = Modifier.size(28.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(16.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            if (txType == TransactionType.TRANSFER) {
                                Text(
                                    text = "Dari Dompet",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(
                                text = selectedWallet?.name ?: "Pilih dompet",
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }

                // Destination Wallet Row for Transfer
                if (txType == TransactionType.TRANSFER && wallets.isNotEmpty()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .clickable { showToWalletPicker = true }
                            .padding(vertical = 8.dp)
                            .testTag("tx_to_wallet_row"),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        if (selectedToWallet != null) {
                            WalletAvatar(wallet = selectedToWallet, size = 32.dp)
                        } else {
                            Icon(
                                imageVector = Icons.Outlined.SwapHoriz,
                                contentDescription = null,
                                modifier = Modifier.size(28.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(16.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Ke Dompet",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = selectedToWallet?.name ?: "Pilih dompet tujuan",
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }

                // Large IDR Amount Display Row matching Reference Screenshot 4
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant
                    ) {
                        Text(
                            text = "IDR",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (expression.isEmpty()) "0"
                            else if (hasOperator) ExpressionEvaluator.formatDisplay(expression)
                            else CurrencyFormatter.formatNumberOnly(evaluatedAmount),
                            style = MaterialTheme.typography.headlineLarge,
                            fontSize = 32.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        if (hasOperator) {
                            Text(
                                text = "= ${CurrencyFormatter.formatRupiah(evaluatedAmount)}",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        HorizontalDivider(
                            thickness = 2.dp,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                }

                // Category Row (hidden for Transfer)
                if (txType != TransactionType.TRANSFER) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .clickable { showCategoryPicker = true }
                            .padding(vertical = 8.dp)
                            .testTag("tx_category_row"),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        if (selectedCategory != null) {
                            CategoryBadge(category = selectedCategory, size = 34.dp)
                        } else {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.surfaceVariant)
                            )
                        }
                        Spacer(modifier = Modifier.width(14.dp))
                        Text(
                            text = selectedCategory?.name ?: "Pilih Kategori",
                            style = MaterialTheme.typography.titleMedium,
                            fontSize = 18.sp,
                            color = if (selectedCategory != null) MaterialTheme.colorScheme.onSurface
                            else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                // Note Row
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Outlined.Notes,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(26.dp)
                    )
                    Spacer(modifier = Modifier.width(16.dp))
                    Box(modifier = Modifier.weight(1f)) {
                        if (note.isEmpty()) {
                            Text(
                                text = "Tulis catatan",
                                style = MaterialTheme.typography.bodyLarge,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        BasicTextField(
                            value = note,
                            onValueChange = { if (it.length <= 300) note = it },
                            textStyle = MaterialTheme.typography.bodyLarge.copy(
                                color = MaterialTheme.colorScheme.onSurface
                            ),
                            singleLine = true,
                            cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("tx_note_input")
                        )
                    }
                }

                // Date Row with Prev / Next Day buttons
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Outlined.CalendarToday,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(24.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    IconButton(onClick = { dateMillis = DateUtilsId.addDays(dateMillis, -1) }) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Outlined.KeyboardArrowLeft,
                            contentDescription = stringResource(R.string.cd_prev_day),
                            tint = MaterialTheme.colorScheme.primary
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.7f),
                        onClick = { showDatePicker = true },
                        modifier = Modifier
                            .weight(1f)
                            .height(42.dp)
                            .testTag("tx_date_button")
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = DateUtilsId.formatFullDate(dateMillis),
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                    IconButton(onClick = { dateMillis = DateUtilsId.addDays(dateMillis, 1) }) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Outlined.KeyboardArrowRight,
                            contentDescription = stringResource(R.string.cd_next_day),
                            tint = MaterialTheme.colorScheme.primary
                        )
                    }
                }

                if (validationError != null) {
                    Text(
                        text = validationError.orEmpty(),
                        style = MaterialTheme.typography.bodySmall,
                        color = ExpenseCoral,
                        modifier = Modifier.padding(horizontal = 4.dp)
                    )
                }
            }

            // Save Button Row
            Button(
                onClick = { submitSave() },
                enabled = canSave,
                shape = RoundedCornerShape(50),
                colors = ButtonDefaults.buttonColors(
                    containerColor = MaterialTheme.colorScheme.primary,
                    contentColor = Color.White,
                    disabledContainerColor = MaterialTheme.colorScheme.surfaceVariant,
                    disabledContentColor = MaterialTheme.colorScheme.onSurfaceVariant
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp)
                    .height(50.dp)
                    .testTag("save_transaction_button")
            ) {
                Text(
                    text = stringResource(R.string.save),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
            }

            // Quick Amount Chips + Custom Calculator Keypad (matching Reference Screenshot 4)
            Surface(
                color = MaterialTheme.colorScheme.background,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    // Quick preset chips
                    val quickAmounts = listOf(10_000L, 15_000L, 25_000L, 50_000L, 100_000L, 200_000L)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState())
                            .padding(bottom = 2.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        quickAmounts.forEach { preset ->
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = MaterialTheme.colorScheme.surface,
                                onClick = {
                                    expression = preset.toString()
                                    validationError = null
                                },
                                modifier = Modifier.height(38.dp)
                            ) {
                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier.padding(horizontal = 14.dp)
                                ) {
                                    Text(
                                        text = CurrencyFormatter.formatNumberOnly(preset),
                                        style = MaterialTheme.typography.labelLarge,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }

                    // Row 1: C  ÷  ×  ⌫
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        CalcKey(label = "C", isAccent = true, onClick = { appendKey("C") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "÷", isAccent = true, onClick = { appendKey("/") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "×", isAccent = true, onClick = { appendKey("*") }, modifier = Modifier.weight(1f))
                        Surface(
                            onClick = { appendKey("DEL") },
                            shape = RoundedCornerShape(50),
                            color = MaterialTheme.colorScheme.surface,
                            modifier = Modifier
                                .weight(1f)
                                .height(46.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Outlined.Backspace,
                                    contentDescription = "Hapus digit",
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        }
                    }

                    // Row 2: 7  8  9  −
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        CalcKey(label = "7", onClick = { appendKey("7") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "8", onClick = { appendKey("8") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "9", onClick = { appendKey("9") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "−", isAccent = true, onClick = { appendKey("-") }, modifier = Modifier.weight(1f))
                    }

                    // Row 3: 4  5  6  +
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        CalcKey(label = "4", onClick = { appendKey("4") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "5", onClick = { appendKey("5") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "6", onClick = { appendKey("6") }, modifier = Modifier.weight(1f))
                        CalcKey(label = "+", isAccent = true, onClick = { appendKey("+") }, modifier = Modifier.weight(1f))
                    }

                    // Rows 4-5 with tall blue '=' / '>' button on right
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(
                            modifier = Modifier.weight(3f),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                CalcKey(label = "1", onClick = { appendKey("1") }, modifier = Modifier.weight(1f))
                                CalcKey(label = "2", onClick = { appendKey("2") }, modifier = Modifier.weight(1f))
                                CalcKey(label = "3", onClick = { appendKey("3") }, modifier = Modifier.weight(1f))
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                CalcKey(label = "0", onClick = { appendKey("0") }, modifier = Modifier.weight(1f))
                                CalcKey(label = "000", onClick = { appendKey("000") }, modifier = Modifier.weight(1f))
                                CalcKey(label = ".", onClick = { appendKey(".") }, modifier = Modifier.weight(1f))
                            }
                        }

                        Surface(
                            onClick = {
                                if (hasOperator) appendKey("EQ") else submitSave()
                            },
                            shape = RoundedCornerShape(16.dp),
                            color = if (hasOperator) IncomeBlue else MaterialTheme.colorScheme.primary,
                            modifier = Modifier
                                .weight(1f)
                                .height(98.dp)
                                .testTag("calc_action_button")
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = if (hasOperator) "=" else "✓",
                                    style = MaterialTheme.typography.headlineMedium,
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    if (showWalletPicker) {
        WalletPickerSheet(
            title = if (txType == TransactionType.TRANSFER) "Pilih Dompet Asal" else "Pilih Dompet",
            wallets = wallets,
            walletBalances = walletBalances,
            selectedWalletId = walletId,
            includeAllOption = false,
            hideBalance = hideBalance,
            onSelect = { selected ->
                walletId = selected
                if (toWalletId == selected) {
                    toWalletId = wallets.firstOrNull { it.id != selected }?.id.orEmpty()
                }
            },
            onManageWallets = onOpenWallets,
            onDismiss = { showWalletPicker = false }
        )
    }

    if (showToWalletPicker) {
        WalletPickerSheet(
            title = "Pilih Dompet Tujuan",
            wallets = wallets.filter { it.id != walletId },
            walletBalances = walletBalances,
            selectedWalletId = toWalletId,
            includeAllOption = false,
            hideBalance = hideBalance,
            onSelect = { toWalletId = it },
            onDismiss = { showToWalletPicker = false }
        )
    }

    if (showCategoryPicker) {
        CategoryPickerSheet(
            title = "Pilih Kategori",
            categories = CategoryCatalog.forType(txType),
            selectedCategoryId = categoryId,
            onSelect = { categoryId = it.id },
            onDismiss = { showCategoryPicker = false }
        )
    }

    if (showDatePicker) {
        val datePickerState = rememberDatePickerState(initialSelectedDateMillis = dateMillis)
        DatePickerDialog(
            onDismissRequest = { showDatePicker = false },
            confirmButton = {
                TextButton(onClick = {
                    datePickerState.selectedDateMillis?.let { dateMillis = it }
                    showDatePicker = false
                }) { Text("Pilih") }
            },
            dismissButton = {
                TextButton(onClick = { showDatePicker = false }) { Text("Batal") }
            }
        ) {
            DatePicker(state = datePickerState)
        }
    }

    if (showDeleteConfirm && existing != null && onDelete != null) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("Hapus transaksi?") },
            text = { Text("Transaksi ini akan dihapus permanen dan saldo dompet akan disesuaikan.") },
            confirmButton = {
                TextButton(onClick = {
                    showDeleteConfirm = false
                    onDelete(existing.id)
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

@Composable
private fun CalcKey(
    label: String,
    isAccent: Boolean = false,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(50),
        color = MaterialTheme.colorScheme.surface,
        modifier = modifier.height(46.dp)
    ) {
        Box(contentAlignment = Alignment.Center) {
            Text(
                text = label,
                style = MaterialTheme.typography.titleMedium,
                fontSize = 19.sp,
                fontWeight = if (isAccent) FontWeight.Bold else FontWeight.Medium,
                color = if (isAccent) MaterialTheme.colorScheme.primary
                else MaterialTheme.colorScheme.onSurface
            )
        }
    }
}
