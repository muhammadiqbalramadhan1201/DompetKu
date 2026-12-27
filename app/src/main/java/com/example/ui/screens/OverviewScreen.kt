package com.example.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.NotificationsNone
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.CategoryCatalog
import com.example.ui.components.CategoryDonutChart
import com.example.ui.components.WalletAvatar
import com.example.ui.theme.ExpenseCoral
import com.example.ui.theme.IncomeBlue
import com.example.ui.theme.WarningAmber
import com.example.util.CurrencyFormatter
import com.example.util.DateUtilsId
import com.example.viewmodel.FinanceDashboardState
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.roundToInt

@Composable
fun OverviewScreen(
    state: FinanceDashboardState,
    onToggleHideBalance: () -> Unit,
    onOpenSearch: () -> Unit,
    onOpenAlerts: () -> Unit,
    onOpenWallets: () -> Unit,
    onOpenReports: () -> Unit,
    onOpenBudgets: () -> Unit,
    onCreateStarterWallets: () -> Unit,
    onWalletClick: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    var reportTab by remember { mutableIntStateOf(0) } // 0 = Expense, 1 = Income
    var chartPage by remember { mutableIntStateOf(0) } // 0 = Trend Line, 1 = Category Donut

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(bottom = 24.dp)
    ) {
        // Header: Total Balance + Eye Toggle + Search + Notifications
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 18.dp, end = 8.dp, top = 12.dp, bottom = 14.dp),
                verticalAlignment = Alignment.Top
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = CurrencyFormatter.formatRupiah(
                                state.totalBalance,
                                masked = state.hideBalance
                            ),
                            style = MaterialTheme.typography.headlineLarge,
                            fontSize = 28.sp,
                            color = MaterialTheme.colorScheme.onBackground,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        IconButton(
                            onClick = onToggleHideBalance,
                            modifier = Modifier.testTag("toggle_balance_button")
                        ) {
                            Icon(
                                imageVector = if (state.hideBalance) Icons.Outlined.VisibilityOff
                                else Icons.Outlined.Visibility,
                                contentDescription = stringResource(R.string.cd_toggle_balance),
                                tint = MaterialTheme.colorScheme.onBackground,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                    }
                    Text(
                        text = stringResource(R.string.total_balance_label),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                IconButton(
                    onClick = onOpenSearch,
                    modifier = Modifier.testTag("overview_search_button")
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Search,
                        contentDescription = stringResource(R.string.cd_search),
                        tint = MaterialTheme.colorScheme.onBackground
                    )
                }
                IconButton(
                    onClick = onOpenAlerts,
                    modifier = Modifier.testTag("overview_alerts_button")
                ) {
                    BadgedBox(
                        badge = {
                            if (state.budgetAlerts.isNotEmpty()) {
                                Badge(containerColor = ExpenseCoral) {
                                    Text("${state.budgetAlerts.size}")
                                }
                            }
                        }
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.NotificationsNone,
                            contentDescription = stringResource(R.string.cd_notifications),
                            tint = MaterialTheme.colorScheme.onBackground
                        )
                    }
                }
            }
        }

        if (state.isLoading) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(220.dp),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
                }
            }
            return@LazyColumn
        }

        // Card 1: Dompet Saya (Multiple Wallets)
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
            ) {
                Column(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(start = 18.dp, end = 10.dp, top = 12.dp, bottom = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = stringResource(R.string.my_wallets),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = stringResource(R.string.see_all),
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .clickable(onClick = onOpenWallets)
                                .padding(horizontal = 10.dp, vertical = 10.dp)
                                .testTag("see_all_wallets_button")
                        )
                    }
                    HorizontalDivider(
                        color = MaterialTheme.colorScheme.outline.copy(alpha = 0.6f),
                        modifier = Modifier.padding(horizontal = 16.dp)
                    )

                    if (state.wallets.isEmpty()) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(18.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = "Belum ada dompet. Buat dompet untuk mulai mencatat keuangan.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Button(
                                    onClick = onCreateStarterWallets,
                                    shape = RoundedCornerShape(50),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = MaterialTheme.colorScheme.primary
                                    ),
                                    modifier = Modifier.testTag("create_starter_wallets_button")
                                ) {
                                    Text("Siapkan 3 Dompet")
                                }
                                Surface(
                                    onClick = onOpenWallets,
                                    shape = RoundedCornerShape(50),
                                    color = MaterialTheme.colorScheme.surfaceVariant
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Icon(
                                            imageVector = Icons.Outlined.Add,
                                            contentDescription = null,
                                            modifier = Modifier.size(18.dp),
                                            tint = MaterialTheme.colorScheme.onSurface
                                        )
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = "Custom",
                                            style = MaterialTheme.typography.labelLarge
                                        )
                                    }
                                }
                            }
                        }
                    } else {
                        state.wallets.take(4).forEachIndexed { idx, wallet ->
                            val bal = state.walletBalances[wallet.id] ?: wallet.initialBalance
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { onWalletClick(wallet.id) }
                                    .padding(horizontal = 18.dp, vertical = 13.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                WalletAvatar(wallet = wallet, size = 42.dp)
                                Spacer(modifier = Modifier.width(14.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = wallet.name,
                                        style = MaterialTheme.typography.titleSmall,
                                        color = MaterialTheme.colorScheme.onSurface,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                                Text(
                                    text = CurrencyFormatter.formatRupiah(
                                        bal,
                                        masked = state.hideBalance
                                    ),
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = if (bal < 0) ExpenseCoral else MaterialTheme.colorScheme.onSurface
                                )
                            }
                            if (idx < state.wallets.take(4).lastIndex) {
                                HorizontalDivider(
                                    color = MaterialTheme.colorScheme.outline.copy(alpha = 0.4f),
                                    modifier = Modifier.padding(start = 74.dp, end = 16.dp)
                                )
                            }
                        }
                    }
                }
            }
        }

        // Section Header: Laporan bulan ini
        item {
            Spacer(modifier = Modifier.height(18.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = stringResource(R.string.this_month_report),
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = stringResource(R.string.view_reports),
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .clickable(onClick = onOpenReports)
                        .padding(horizontal = 8.dp, vertical = 8.dp)
                        .testTag("view_reports_link")
                )
            }
        }

        // Card 2: Monthly Trend & Category Report Card
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
            ) {
                Column(modifier = Modifier.fillMaxWidth()) {
                    // Expense / Income Tab Strip
                    Row(modifier = Modifier.fillMaxWidth()) {
                        ReportMetricTab(
                            label = stringResource(R.string.total_expense),
                            amount = CurrencyFormatter.formatRupiah(
                                state.monthlyExpense,
                                masked = state.hideBalance
                            ),
                            selected = reportTab == 0,
                            amountColor = ExpenseCoral,
                            indicatorColor = ExpenseCoral,
                            onClick = { reportTab = 0 },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("report_tab_expense")
                        )
                        ReportMetricTab(
                            label = stringResource(R.string.total_income),
                            amount = CurrencyFormatter.formatRupiah(
                                state.monthlyIncome,
                                masked = state.hideBalance
                            ),
                            selected = reportTab == 1,
                            amountColor = IncomeBlue,
                            indicatorColor = IncomeBlue,
                            onClick = { reportTab = 1 },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("report_tab_income")
                        )
                    }
                    HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.5f))

                    Spacer(modifier = Modifier.height(14.dp))

                    if (chartPage == 0) {
                        val currentSeries = if (reportTab == 0) state.trendExpenseCurrent else state.trendIncomeCurrent
                        val prevSeries = if (reportTab == 0) state.trendExpensePrev else state.trendIncomePrev
                        val lineColor = if (reportTab == 0) ExpenseCoral else IncomeBlue
                        val currentTotal = if (reportTab == 0) state.monthlyExpense else state.monthlyIncome
                        val prevTotal = if (reportTab == 0) state.prevMonthExpense else state.prevMonthIncome

                        TrendLineChartCardContent(
                            yearMonth = state.selectedMonth,
                            currentSeries = currentSeries,
                            prevSeries = prevSeries,
                            currentTotal = currentTotal,
                            prevTotal = prevTotal,
                            lineColor = lineColor,
                            hideBalance = state.hideBalance
                        )
                    } else {
                        val items = if (reportTab == 0) state.expenseCategoryBreakdown else state.incomeCategoryBreakdown
                        val total = if (reportTab == 0) state.monthlyExpense else state.monthlyIncome
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            CategoryDonutChart(
                                items = items,
                                centerLabel = if (reportTab == 0) "Pengeluaran" else "Pendapatan",
                                centerAmount = if (state.hideBalance) "•••" else CurrencyFormatter.formatCompact(total)
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            if (items.isEmpty()) {
                                Text(
                                    text = "Belum ada transaksi bulan ini",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(vertical = 8.dp)
                                )
                            } else {
                                items.take(4).forEach { entry ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(vertical = 5.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(10.dp)
                                                .clip(CircleShape)
                                                .background(entry.category.color)
                                        )
                                        Spacer(modifier = Modifier.width(8.dp))
                                        Text(
                                            text = entry.category.name,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurface,
                                            modifier = Modifier.weight(1f)
                                        )
                                        Text(
                                            text = "${(entry.percentage * 100).roundToInt()}%",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Spacer(modifier = Modifier.width(10.dp))
                                        Text(
                                            text = CurrencyFormatter.formatRupiah(
                                                entry.amount,
                                                masked = state.hideBalance
                                            ),
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.SemiBold,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Carousel pager footer matching reference screenshot
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        IconButton(onClick = { chartPage = if (chartPage == 0) 1 else 0 }) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Outlined.KeyboardArrowLeft,
                                contentDescription = "Grafik sebelumnya",
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                        Text(
                            text = if (chartPage == 0) stringResource(R.string.trend_report)
                            else stringResource(R.string.category_report),
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                        IconButton(onClick = { chartPage = if (chartPage == 0) 1 else 0 }) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Outlined.KeyboardArrowRight,
                                contentDescription = "Grafik berikutnya",
                                tint = MaterialTheme.colorScheme.primary
                            )
                        }
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 14.dp),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        repeat(2) { idx ->
                            Box(
                                modifier = Modifier
                                    .padding(horizontal = 4.dp)
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(
                                        if (idx == chartPage) MaterialTheme.colorScheme.onSurfaceVariant
                                        else MaterialTheme.colorScheme.outline
                                    )
                            )
                        }
                    }
                }
            }
        }

        // Card 3: Anggaran Bulan Ini Mini Card (replaces promotional ad banner with real value!)
        item {
            Spacer(modifier = Modifier.height(16.dp))
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                onClick = onOpenBudgets,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
                    .testTag("overview_budget_card")
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Anggaran Bulan Ini",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = if (state.activeBudgetProgress.isEmpty()) "Atur" else "Detail",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    Spacer(modifier = Modifier.height(10.dp))

                    if (state.activeBudgetProgress.isEmpty()) {
                        Text(
                            text = "Tetapkan batas belanja bulanan agar keuangan tetap terkontrol.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    } else {
                        val limit = state.totalBudgetLimit.coerceAtLeast(1L)
                        val spent = state.totalBudgetSpent
                        val fraction = (spent.toFloat() / limit.toFloat()).coerceIn(0f, 1f)
                        val progressColor = when {
                            spent > limit -> ExpenseCoral
                            fraction >= 0.75f -> WarningAmber
                            else -> MaterialTheme.colorScheme.primary
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "Terpakai ${CurrencyFormatter.formatRupiah(spent, masked = state.hideBalance)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = CurrencyFormatter.formatRupiah(limit, masked = state.hideBalance),
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        LinearProgressIndicator(
                            progress = { fraction },
                            color = progressColor,
                            trackColor = MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(RoundedCornerShape(50))
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        val remaining = state.totalBudgetLimit - spent
                        Text(
                            text = if (remaining >= 0)
                                "Sisa ${CurrencyFormatter.formatRupiah(remaining, masked = state.hideBalance)} untuk ${DateUtilsId.daysRemainingInMonth(state.selectedMonth)} hari"
                            else "Melebihi anggaran ${CurrencyFormatter.formatRupiah(-remaining, masked = state.hideBalance)}",
                            style = MaterialTheme.typography.labelSmall,
                            color = if (remaining >= 0) MaterialTheme.colorScheme.primary else ExpenseCoral,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun ReportMetricTab(
    label: String,
    amount: String,
    selected: Boolean,
    amountColor: Color,
    indicatorColor: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .clickable(onClick = onClick)
            .padding(top = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = amount,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = amountColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        Spacer(modifier = Modifier.height(10.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(3.dp)
                .background(if (selected) indicatorColor else Color.Transparent)
        )
    }
}

@Composable
private fun TrendLineChartCardContent(
    yearMonth: String,
    currentSeries: List<Float>,
    prevSeries: List<Float>,
    currentTotal: Long,
    prevTotal: Long,
    lineColor: Color,
    hideBalance: Boolean
) {
    val totalDays = DateUtilsId.daysInMonth(yearMonth)
    var selectedDayIndex by remember(currentSeries, yearMonth) {
        mutableIntStateOf((currentSeries.size - 1).coerceAtLeast(0))
    }

    val safeSelectedIdx = selectedDayIndex.coerceIn(0, (currentSeries.size - 1).coerceAtLeast(0))
    val selectedValue = if (currentSeries.isNotEmpty()) currentSeries[safeSelectedIdx].toLong() else currentTotal
    val selectedPrevValue = when {
        prevSeries.isEmpty() -> prevTotal
        safeSelectedIdx < prevSeries.size -> prevSeries[safeSelectedIdx].toLong()
        else -> prevSeries.last().toLong()
    }
    val selectedDayNum = (safeSelectedIdx + 1).coerceIn(1, totalDays)

    val maxRaw = max(
        currentSeries.maxOrNull() ?: 0f,
        prevSeries.maxOrNull() ?: 0f
    )
    val chartMax = remember(maxRaw) {
        if (maxRaw <= 0f) 1_000_000f
        else {
            val step = when {
                maxRaw >= 10_000_000f -> 5_000_000f
                maxRaw >= 4_000_000f -> 2_000_000f
                maxRaw >= 1_000_000f -> 500_000f
                maxRaw >= 200_000f -> 100_000f
                else -> 50_000f
            }
            (ceil(maxRaw / step) * step).coerceAtLeast(step * 2f)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp)
    ) {
        // Tooltip pill matching reference screenshot
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.End
        ) {
            Surface(
                shape = RoundedCornerShape(10.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.7f)
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                    horizontalAlignment = Alignment.End
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "${DateUtilsId.formatAxisDate(selectedDayNum, yearMonth)}: ",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = CurrencyFormatter.formatRupiah(selectedValue, masked = hideBalance),
                            style = MaterialTheme.typography.labelLarge,
                            color = lineColor,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Text(
                        text = "Periode lalu: ${CurrencyFormatter.formatRupiah(selectedPrevValue, masked = hideBalance)}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Canvas Line/Area Chart with right-side Y-axis labels
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(145.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            val gridColor = MaterialTheme.colorScheme.outline
            val prevColor = MaterialTheme.colorScheme.outlineVariant
            val surfaceColor = MaterialTheme.colorScheme.surface

            Canvas(
                modifier = Modifier
                    .weight(1f)
                    .height(135.dp)
                    .pointerInput(currentSeries.size) {
                        detectTapGestures { offset ->
                            if (currentSeries.isNotEmpty() && totalDays > 1) {
                                val frac = (offset.x / size.width.toFloat()).coerceIn(0f, 1f)
                                val dayIdx = (frac * (totalDays - 1)).roundToInt()
                                selectedDayIndex = dayIdx.coerceIn(0, currentSeries.lastIndex)
                            }
                        }
                    }
            ) {
                val w = size.width
                val h = size.height
                val bottomY = h - 6.dp.toPx()
                val topY = 8.dp.toPx()
                val plotH = bottomY - topY

                // Horizontal dashed gridlines
                val dashEffect = PathEffect.dashPathEffect(floatArrayOf(8f, 8f), 0f)
                for (step in 0..3) {
                    val y = topY + (plotH * step / 3f)
                    drawLine(
                        color = gridColor.copy(alpha = 0.7f),
                        start = Offset(0f, y),
                        end = Offset(w, y),
                        strokeWidth = 1.dp.toPx(),
                        pathEffect = if (step < 3) dashEffect else null
                    )
                }

                // Previous month curve (gray)
                if (prevSeries.size >= 2) {
                    val prevPath = Path()
                    prevSeries.forEachIndexed { idx, value ->
                        val x = if (prevSeries.size > 1) w * (idx.toFloat() / (prevSeries.size - 1).toFloat()) else 0f
                        val y = bottomY - ((value / chartMax).coerceIn(0f, 1f) * plotH)
                        if (idx == 0) prevPath.moveTo(x, y) else prevPath.lineTo(x, y)
                    }
                    drawPath(
                        path = prevPath,
                        color = prevColor.copy(alpha = 0.7f),
                        style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)
                    )
                }

                // Current month curve + gradient area fill
                if (currentSeries.isNotEmpty()) {
                    val linePath = Path()
                    val areaPath = Path()
                    val denom = (totalDays - 1).coerceAtLeast(1).toFloat()
                    var lastX = 0f
                    var lastY = bottomY

                    currentSeries.forEachIndexed { idx, value ->
                        val x = w * (idx.toFloat() / denom)
                        val y = bottomY - ((value / chartMax).coerceIn(0f, 1f) * plotH)
                        if (idx == 0) {
                            linePath.moveTo(x, y)
                            areaPath.moveTo(x, bottomY)
                            areaPath.lineTo(x, y)
                        } else {
                            linePath.lineTo(x, y)
                            areaPath.lineTo(x, y)
                        }
                        lastX = x
                        lastY = y
                    }
                    areaPath.lineTo(lastX, bottomY)
                    areaPath.close()

                    drawPath(
                        path = areaPath,
                        brush = Brush.verticalGradient(
                            colors = listOf(lineColor.copy(alpha = 0.24f), lineColor.copy(alpha = 0.02f)),
                            startY = topY,
                            endY = bottomY
                        )
                    )
                    drawPath(
                        path = linePath,
                        color = lineColor,
                        style = Stroke(width = 2.6.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)
                    )

                    // Vertical crosshair + highlighted circle marker
                    val markerX = w * (safeSelectedIdx.toFloat() / denom)
                    val markerVal = currentSeries[safeSelectedIdx]
                    val markerY = bottomY - ((markerVal / chartMax).coerceIn(0f, 1f) * plotH)

                    drawLine(
                        color = gridColor,
                        start = Offset(markerX, topY),
                        end = Offset(markerX, bottomY),
                        strokeWidth = 1.dp.toPx()
                    )
                    drawCircle(
                        color = surfaceColor,
                        radius = 6.dp.toPx(),
                        center = Offset(markerX, markerY)
                    )
                    drawCircle(
                        color = lineColor,
                        radius = 5.dp.toPx(),
                        center = Offset(markerX, markerY),
                        style = Stroke(width = 2.5.dp.toPx())
                    )
                }
            }

            Spacer(modifier = Modifier.width(8.dp))

            // Right-aligned Y-axis labels
            Column(
                modifier = Modifier.height(135.dp),
                verticalArrangement = Arrangement.SpaceBetween,
                horizontalAlignment = Alignment.End
            ) {
                for (step in 3 downTo 0) {
                    val v = (chartMax * step / 3f).toLong()
                    Text(
                        text = if (hideBalance) "•" else CurrencyFormatter.formatCompact(v),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        fontSize = 10.sp
                    )
                }
            }
        }

        // X-axis date labels
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(end = 40.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = DateUtilsId.formatAxisDate(1, yearMonth),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                text = DateUtilsId.formatAxisDate(totalDays, yearMonth),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Legend
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(9.dp)
                    .clip(CircleShape)
                    .background(lineColor)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "Bulan ini",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.width(18.dp))
            Box(
                modifier = Modifier
                    .size(9.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.outlineVariant)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "Bulan sebelumnya",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
