package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.MonthlyBarItem
import com.example.ui.components.CategoryBadge
import com.example.ui.components.CategoryDonutChart
import com.example.ui.components.MonthSwitcherRow
import com.example.ui.components.WalletFilterChip
import com.example.ui.components.WalletPickerSheet
import com.example.ui.theme.ExpenseCoral
import com.example.ui.theme.IncomeBlue
import com.example.util.CurrencyFormatter
import com.example.viewmodel.FinanceDashboardState
import kotlin.math.max
import kotlin.math.roundToInt

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportsScreen(
    state: FinanceDashboardState,
    onBack: () -> Unit,
    onShiftMonth: (Int) -> Unit,
    onSelectWallet: (String) -> Unit,
    onOpenWallets: () -> Unit,
    modifier: Modifier = Modifier
) {
    BackHandler { onBack() }

    var showWalletPicker by remember { mutableStateOf(false) }
    var categoryTab by remember { mutableIntStateOf(0) } // 0 = Expense, 1 = Income

    Scaffold(
        modifier = modifier,
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = { Text("Laporan Keuangan", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onBack, modifier = Modifier.testTag("reports_back_button")) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Outlined.ArrowBack,
                            contentDescription = stringResource(R.string.cd_back)
                        )
                    }
                },
                actions = {
                    WalletFilterChip(
                        selectedWalletId = state.selectedWalletId,
                        wallets = state.wallets,
                        onClick = { showWalletPicker = true },
                        modifier = Modifier.padding(end = 10.dp)
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface
                )
            )
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Month switcher card
            item {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        MonthSwitcherRow(
                            yearMonth = state.selectedMonth,
                            onPrevMonth = { onShiftMonth(-1) },
                            onNextMonth = { onShiftMonth(1) }
                        )
                        HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.5f))
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            SummaryStatColumn("Pemasukan", state.monthlyIncome, IncomeBlue, state.hideBalance)
                            SummaryStatColumn("Pengeluaran", state.monthlyExpense, ExpenseCoral, state.hideBalance)
                            SummaryStatColumn(
                                "Selisih",
                                state.monthlyNet,
                                if (state.monthlyNet >= 0) MaterialTheme.colorScheme.primary else ExpenseCoral,
                                state.hideBalance
                            )
                        }
                    }
                }
            }

            // 6-Month Cashflow Bar Chart
            item {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(18.dp)) {
                        Text(
                            text = "Arus Kas 6 Bulan Terakhir",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        MonthlyComparisonBarChart(items = state.monthlyBars)
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(9.dp)
                                    .clip(CircleShape)
                                    .background(IncomeBlue)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Pemasukan", style = MaterialTheme.typography.bodySmall)
                            Spacer(modifier = Modifier.width(18.dp))
                            Box(
                                modifier = Modifier
                                    .size(9.dp)
                                    .clip(CircleShape)
                                    .background(ExpenseCoral)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Pengeluaran", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }

            // Category Breakdown Donut & Ranked List
            item {
                val items = if (categoryTab == 0) state.expenseCategoryBreakdown else state.incomeCategoryBreakdown
                val total = if (categoryTab == 0) state.monthlyExpense else state.monthlyIncome

                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(modifier = Modifier.padding(3.dp)) {
                                listOf("Pengeluaran", "Pemasukan").forEachIndexed { idx, label ->
                                    val selected = categoryTab == idx
                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(40.dp)
                                            .clip(RoundedCornerShape(50))
                                            .background(if (selected) MaterialTheme.colorScheme.surface else Color.Transparent)
                                            .clickable { categoryTab = idx },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = label,
                                            style = MaterialTheme.typography.labelLarge,
                                            color = if (selected) MaterialTheme.colorScheme.onSurface
                                            else MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(18.dp))

                        CategoryDonutChart(
                            items = items,
                            centerLabel = if (categoryTab == 0) "Total Keluar" else "Total Masuk",
                            centerAmount = if (state.hideBalance) "•••" else CurrencyFormatter.formatCompact(total)
                        )

                        Spacer(modifier = Modifier.height(18.dp))

                        if (items.isEmpty()) {
                            Text(
                                text = "Belum ada data untuk bulan ini.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        } else {
                            items.forEach { entry ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    CategoryBadge(category = entry.category, size = 38.dp)
                                    Spacer(modifier = Modifier.width(12.dp))
                                    Column(modifier = Modifier.weight(1f)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Text(
                                                text = entry.category.name,
                                                style = MaterialTheme.typography.titleSmall
                                            )
                                            Text(
                                                text = CurrencyFormatter.formatRupiah(
                                                    entry.amount,
                                                    masked = state.hideBalance
                                                ),
                                                style = MaterialTheme.typography.titleSmall,
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            LinearProgressIndicator(
                                                progress = { entry.percentage },
                                                color = entry.category.color,
                                                trackColor = MaterialTheme.colorScheme.surfaceVariant,
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .height(6.dp)
                                                    .clip(RoundedCornerShape(50))
                                            )
                                            Spacer(modifier = Modifier.width(8.dp))
                                            Text(
                                                text = "${(entry.percentage * 100).roundToInt()}%",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }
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
}

@Composable
private fun SummaryStatColumn(
    label: String,
    amount: Long,
    color: Color,
    masked: Boolean
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = if (masked) "•••" else CurrencyFormatter.formatCompact(amount),
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = color
        )
    }
}

@Composable
private fun MonthlyComparisonBarChart(items: List<MonthlyBarItem>) {
    val maxVal = remember(items) {
        items.maxOfOrNull { max(it.income, it.expense) }?.coerceAtLeast(100_000L) ?: 100_000L
    }
    val baseLineColor = MaterialTheme.colorScheme.outline

    Column(modifier = Modifier.fillMaxWidth()) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(140.dp)
        ) {
            val slotW = size.width / items.size.coerceAtLeast(1)
            val barW = (slotW * 0.28f).coerceAtMost(20.dp.toPx())
            val gap = 3.dp.toPx()
            val maxH = size.height - 8.dp.toPx()

            drawLine(
                color = baseLineColor,
                start = Offset(0f, size.height),
                end = Offset(size.width, size.height),
                strokeWidth = 1.dp.toPx()
            )

            items.forEachIndexed { idx, item ->
                val centerX = slotW * idx + slotW / 2f
                val incH = (item.income.toFloat() / maxVal.toFloat()) * maxH
                val expH = (item.expense.toFloat() / maxVal.toFloat()) * maxH

                if (incH > 0f) {
                    drawRoundRect(
                        color = IncomeBlue,
                        topLeft = Offset(centerX - barW - gap / 2f, size.height - incH),
                        size = Size(barW, incH),
                        cornerRadius = CornerRadius(4.dp.toPx(), 4.dp.toPx())
                    )
                }
                if (expH > 0f) {
                    drawRoundRect(
                        color = ExpenseCoral,
                        topLeft = Offset(centerX + gap / 2f, size.height - expH),
                        size = Size(barW, expH),
                        cornerRadius = CornerRadius(4.dp.toPx(), 4.dp.toPx())
                    )
                }
            }
        }
        Spacer(modifier = Modifier.height(6.dp))
        Row(modifier = Modifier.fillMaxWidth()) {
            items.forEach { item ->
                Box(modifier = Modifier.weight(1f), contentAlignment = Alignment.Center) {
                    Text(
                        text = item.shortLabel,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}
