package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.BarChart
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material.icons.outlined.KeyboardArrowUp
import androidx.compose.material.icons.outlined.ReceiptLong
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.DailyCashflow
import com.example.data.Transaction
import com.example.ui.components.TransactionRowItem
import com.example.ui.components.WalletFilterChip
import com.example.ui.components.WalletPickerSheet
import com.example.ui.theme.ExpenseCoral
import com.example.ui.theme.IncomeBlue
import com.example.util.CurrencyFormatter
import com.example.util.DateUtilsId
import com.example.viewmodel.FinanceDashboardState

@Composable
fun TransactionsScreen(
    state: FinanceDashboardState,
    onSelectMonth: (String) -> Unit,
    onSelectWallet: (String) -> Unit,
    onOpenWallets: () -> Unit,
    onOpenReports: () -> Unit,
    onOpenSearch: () -> Unit,
    onTransactionClick: (Transaction) -> Unit,
    modifier: Modifier = Modifier
) {
    var showWalletPicker by remember { mutableStateOf(false) }
    var showCalendar by remember { mutableStateOf(false) }
    var selectedCalendarDay by remember(state.selectedMonth) { mutableStateOf<Int?>(null) }

    val walletMap = remember(state.wallets) { state.wallets.associateBy { it.id } }
    val selectedBalance = if (state.selectedWalletId == "ALL") {
        state.totalBalance
    } else {
        state.walletBalances[state.selectedWalletId] ?: 0L
    }

    val currentYm = remember { DateUtilsId.currentYearMonth() }
    val prevYm = remember(currentYm) { DateUtilsId.shiftYearMonth(currentYm, -1) }
    val nextYm = remember(currentYm) { DateUtilsId.shiftYearMonth(currentYm, 1) }

    val monthTabs = remember(state.selectedMonth, currentYm, prevYm, nextYm) {
        listOf(
            DateUtilsId.shiftYearMonth(state.selectedMonth, -1) to
                when (DateUtilsId.shiftYearMonth(state.selectedMonth, -1)) {
                    prevYm -> "BULAN LALU"
                    currentYm -> "BULAN INI"
                    else -> DateUtilsId.formatShortMonth(DateUtilsId.shiftYearMonth(state.selectedMonth, -1)).uppercase()
                },
            state.selectedMonth to
                when (state.selectedMonth) {
                    currentYm -> "BULAN INI"
                    prevYm -> "BULAN LALU"
                    nextYm -> "MASA DEPAN"
                    else -> DateUtilsId.formatMonthYear(state.selectedMonth).uppercase()
                },
            DateUtilsId.shiftYearMonth(state.selectedMonth, 1) to
                when (DateUtilsId.shiftYearMonth(state.selectedMonth, 1)) {
                    nextYm -> "MASA DEPAN"
                    currentYm -> "BULAN INI"
                    else -> DateUtilsId.formatShortMonth(DateUtilsId.shiftYearMonth(state.selectedMonth, 1)).uppercase()
                }
        )
    }

    val displayedGroups = remember(state.groupedDailyTransactions, selectedCalendarDay) {
        if (selectedCalendarDay == null) state.groupedDailyTransactions
        else state.groupedDailyTransactions.filter {
            DateUtilsId.dayOfMonth(it.dateEpochMillis) == selectedCalendarDay
        }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        // White top chrome matching Reference Screenshot 3
        Surface(
            color = MaterialTheme.colorScheme.surface,
            shadowElevation = 1.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Spacer(modifier = Modifier.width(48.dp))
                    WalletFilterChip(
                        selectedWalletId = state.selectedWalletId,
                        wallets = state.wallets,
                        onClick = { showWalletPicker = true }
                    )
                    IconButton(
                        onClick = onOpenSearch,
                        modifier = Modifier.testTag("tx_search_button")
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Search,
                            contentDescription = stringResource(R.string.cd_search),
                            tint = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }

                // Centered Saldo
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 2.dp, bottom = 10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Saldo",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = CurrencyFormatter.formatRupiah(selectedBalance, masked = state.hideBalance),
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }

                // Month Tabs Strip
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    monthTabs.forEachIndexed { idx, (ym, label) ->
                        val isSelected = idx == 1
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    selectedCalendarDay = null
                                    onSelectMonth(ym)
                                }
                                .padding(top = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelLarge,
                                fontSize = 13.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                color = if (isSelected) MaterialTheme.colorScheme.onSurface
                                else MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Box(
                                modifier = Modifier
                                    .width(44.dp)
                                    .height(3.dp)
                                    .clip(RoundedCornerShape(50))
                                    .background(
                                        if (isSelected) MaterialTheme.colorScheme.onSurface
                                        else Color.Transparent
                                    )
                            )
                        }
                    }
                }
            }
        }

        // Scrollable Body
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(bottom = 24.dp)
        ) {
            // Summary Breakdown Card
            item {
                Surface(
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp, vertical = 14.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "Pemasukan",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = CurrencyFormatter.formatRupiah(
                                    state.monthlyIncome,
                                    masked = state.hideBalance
                                ),
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = IncomeBlue
                            )
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "Pengeluaran",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = CurrencyFormatter.formatRupiah(
                                    state.monthlyExpense,
                                    masked = state.hideBalance
                                ),
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = ExpenseCoral
                            )
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End
                        ) {
                            HorizontalDivider(
                                modifier = Modifier.width(140.dp),
                                color = MaterialTheme.colorScheme.outline
                            )
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End
                        ) {
                            Text(
                                text = CurrencyFormatter.formatRupiah(
                                    state.monthlyNet,
                                    masked = state.hideBalance
                                ),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }
            }

            // Action Strip: Melihat laporan | Tampilkan kalender
            item {
                HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.6f))
                Surface(
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            modifier = Modifier
                                .weight(1f)
                                .height(50.dp)
                                .clickable(onClick = onOpenReports)
                                .padding(horizontal = 12.dp)
                                .testTag("tx_view_reports_button"),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.BarChart,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Melihat laporan",
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        Box(
                            modifier = Modifier
                                .width(1.dp)
                                .height(24.dp)
                                .background(MaterialTheme.colorScheme.outline)
                        )
                        Row(
                            modifier = Modifier
                                .weight(1f)
                                .height(50.dp)
                                .clickable { showCalendar = !showCalendar }
                                .padding(horizontal = 12.dp)
                                .testTag("toggle_calendar_button"),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.CalendarMonth,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = if (showCalendar) "Tutup kalender" else "Tampilkan kalender",
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Icon(
                                imageVector = if (showCalendar) Icons.Outlined.KeyboardArrowUp
                                else Icons.Outlined.KeyboardArrowDown,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }

            // Expandable Monthly Calendar View
            item {
                AnimatedVisibility(visible = showCalendar) {
                    MonthCalendarGrid(
                        yearMonth = state.selectedMonth,
                        dailyTotals = state.calendarDailyTotals,
                        selectedDay = selectedCalendarDay,
                        onSelectDay = { day ->
                            selectedCalendarDay = if (selectedCalendarDay == day) null else day
                        }
                    )
                }
            }

            if (selectedCalendarDay != null) {
                item {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Filter tanggal $selectedCalendarDay ${DateUtilsId.formatMonthYear(state.selectedMonth)}",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = "Tampilkan semua",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .clickable { selectedCalendarDay = null }
                                .padding(horizontal = 8.dp, vertical = 6.dp)
                        )
                    }
                }
            }

            if (displayedGroups.isEmpty()) {
                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 32.dp, vertical = 56.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            modifier = Modifier
                                .size(68.dp)
                                .clip(CircleShape)
                                .background(MaterialTheme.colorScheme.surfaceVariant),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.ReceiptLong,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.size(34.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(14.dp))
                        Text(
                            text = "Belum ada transaksi",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Tekan tombol + di tengah bawah untuk mencatat pemasukan, pengeluaran, atau transfer.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )
                    }
                }
            } else {
                items(displayedGroups, key = { it.dateEpochMillis }) { group ->
                    Spacer(modifier = Modifier.height(12.dp))
                    Surface(
                        color = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            // Daily header matching reference screenshot
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 16.dp, vertical = 12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = group.dayNumber,
                                    style = MaterialTheme.typography.headlineLarge,
                                    fontSize = 30.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Spacer(modifier = Modifier.width(12.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = group.titleLabel,
                                        style = MaterialTheme.typography.titleSmall,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = group.monthYearLabel,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Text(
                                    text = CurrencyFormatter.formatRupiah(
                                        group.netAmount,
                                        masked = state.hideBalance
                                    ),
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = if (group.netAmount < 0) MaterialTheme.colorScheme.onSurface
                                    else IncomeBlue
                                )
                            }
                            HorizontalDivider(
                                color = MaterialTheme.colorScheme.outline.copy(alpha = 0.5f),
                                modifier = Modifier.padding(horizontal = 16.dp)
                            )

                            group.transactions.forEachIndexed { idx, tx ->
                                TransactionRowItem(
                                    transaction = tx,
                                    wallet = walletMap[tx.walletId],
                                    toWallet = walletMap[tx.toWalletId],
                                    hideBalance = state.hideBalance,
                                    onClick = { onTransactionClick(tx) }
                                )
                                if (idx < group.transactions.lastIndex) {
                                    HorizontalDivider(
                                        color = MaterialTheme.colorScheme.outline.copy(alpha = 0.35f),
                                        modifier = Modifier.padding(start = 72.dp, end = 16.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showWalletPicker) {
        WalletPickerSheet(
            title = "Pilih Dompet",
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
}

@Composable
private fun MonthCalendarGrid(
    yearMonth: String,
    dailyTotals: Map<Int, DailyCashflow>,
    selectedDay: Int?,
    onSelectDay: (Int) -> Unit
) {
    val daysCount = DateUtilsId.daysInMonth(yearMonth)
    val startOffset = DateUtilsId.firstDayOfWeekOffset(yearMonth)
    val dayHeaders = listOf("Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min")
    val totalCells = ((startOffset + daysCount + 6) / 7) * 7

    Surface(
        color = MaterialTheme.colorScheme.surface,
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 8.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 12.dp)
        ) {
            Row(modifier = Modifier.fillMaxWidth()) {
                dayHeaders.forEach { d ->
                    Text(
                        text = d,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
            Spacer(modifier = Modifier.height(8.dp))
            for (row in 0 until (totalCells / 7)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(2.dp)
                ) {
                    for (col in 0..6) {
                        val cellIndex = row * 7 + col
                        val dayNum = cellIndex - startOffset + 1
                        if (dayNum in 1..daysCount) {
                            val cashflow = dailyTotals[dayNum]
                            val isSelected = selectedDay == dayNum
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .aspectRatio(1f)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(
                                        if (isSelected) MaterialTheme.colorScheme.primaryContainer
                                        else Color.Transparent
                                    )
                                    .border(
                                        width = if (isSelected) 1.5.dp else 0.dp,
                                        color = if (isSelected) MaterialTheme.colorScheme.primary else Color.Transparent,
                                        shape = RoundedCornerShape(10.dp)
                                    )
                                    .clickable { onSelectDay(dayNum) }
                                    .padding(2.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                Text(
                                    text = "$dayNum",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                if (cashflow != null && (cashflow.income > 0 || cashflow.expense > 0)) {
                                    Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                                        if (cashflow.income > 0) {
                                            Box(
                                                modifier = Modifier
                                                    .size(5.dp)
                                                    .clip(CircleShape)
                                                    .background(IncomeBlue)
                                            )
                                        }
                                        if (cashflow.expense > 0) {
                                            Box(
                                                modifier = Modifier
                                                    .size(5.dp)
                                                    .clip(CircleShape)
                                                    .background(ExpenseCoral)
                                            )
                                        }
                                    }
                                }
                            }
                        } else {
                            Spacer(modifier = Modifier.weight(1f))
                        }
                    }
                }
            }
        }
    }
}
