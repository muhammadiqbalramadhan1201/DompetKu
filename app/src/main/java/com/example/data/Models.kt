package com.example.data

import androidx.annotation.Keep
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccountBalance
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.CardGiftcard
import androidx.compose.material.icons.outlined.CleanHands
import androidx.compose.material.icons.outlined.CreditCard
import androidx.compose.material.icons.outlined.DirectionsCar
import androidx.compose.material.icons.outlined.Fastfood
import androidx.compose.material.icons.outlined.HealthAndSafety
import androidx.compose.material.icons.outlined.MoreHoriz
import androidx.compose.material.icons.outlined.Movie
import androidx.compose.material.icons.outlined.Payments
import androidx.compose.material.icons.outlined.ReceiptLong
import androidx.compose.material.icons.outlined.Restaurant
import androidx.compose.material.icons.outlined.Savings
import androidx.compose.material.icons.outlined.School
import androidx.compose.material.icons.outlined.ShoppingBag
import androidx.compose.material.icons.outlined.Smartphone
import androidx.compose.material.icons.outlined.SwapHoriz
import androidx.compose.material.icons.outlined.TrendingUp
import androidx.compose.material.icons.outlined.VolunteerActivism
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

enum class WalletType(val label: String) {
    CASH("Tunai"),
    BANK("Bank"),
    EWALLET("E-Wallet"),
    SAVINGS("Tabungan"),
    CREDIT("Kartu Kredit");

    companion object {
        fun fromRaw(raw: String?): WalletType =
            entries.firstOrNull { it.name == raw } ?: CASH
    }
}

enum class TransactionType(val label: String) {
    EXPENSE("Pengeluaran"),
    INCOME("Pemasukan"),
    TRANSFER("Transfer");

    companion object {
        fun fromRaw(raw: String?): TransactionType =
            entries.firstOrNull { it.name == raw } ?: EXPENSE
    }
}

@Keep
@IgnoreExtraProperties
data class UserProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val hideBalance: Boolean = false,
    val defaultWalletId: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class Wallet(
    @DocumentId val id: String = "",
    val name: String = "",
    val initialBalance: Long = 0L,
    val iconKey: String = "wallet",
    val colorHex: String = "#E67E22",
    val walletType: String = WalletType.CASH.name,
    val includeInTotal: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class Transaction(
    @DocumentId val id: String = "",
    val type: String = TransactionType.EXPENSE.name,
    val amount: Long = 0L,
    val walletId: String = "",
    val toWalletId: String = "",
    val categoryId: String = "jajan",
    val note: String = "",
    val dateEpochMillis: Long = 0L,
    val yearMonth: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class Budget(
    @DocumentId val id: String = "",
    val categoryId: String = "ALL",
    val walletId: String = "ALL",
    val limitAmount: Long = 0L,
    val yearMonth: String = "",
    val repeatMonthly: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

data class CategoryInfo(
    val id: String,
    val name: String,
    val icon: ImageVector,
    val color: Color,
    val type: TransactionType
)

data class WalletIconOption(
    val key: String,
    val label: String,
    val icon: ImageVector
)

data class WalletPreset(
    val name: String,
    val type: WalletType,
    val iconKey: String,
    val colorHex: String
)

object CategoryCatalog {
    val allBudgetCategory = CategoryInfo(
        id = "ALL",
        name = "Semua Kategori",
        icon = Icons.Outlined.AccountBalanceWallet,
        color = Color(0xFF1AAE64),
        type = TransactionType.EXPENSE
    )

    val expenseCategories = listOf(
        CategoryInfo("jajan", "Jajan", Icons.Outlined.Fastfood, Color(0xFFE55353), TransactionType.EXPENSE),
        CategoryInfo("makanan", "Makan & Minum", Icons.Outlined.Restaurant, Color(0xFFFF7043), TransactionType.EXPENSE),
        CategoryInfo("kebersihan", "Kebersihan", Icons.Outlined.CleanHands, Color(0xFF29B6F6), TransactionType.EXPENSE),
        CategoryInfo("transportasi", "Transportasi", Icons.Outlined.DirectionsCar, Color(0xFFFBC02D), TransactionType.EXPENSE),
        CategoryInfo("belanja", "Belanja", Icons.Outlined.ShoppingBag, Color(0xFFAB47BC), TransactionType.EXPENSE),
        CategoryInfo("tagihan", "Tagihan", Icons.Outlined.ReceiptLong, Color(0xFF5C6BC0), TransactionType.EXPENSE),
        CategoryInfo("hiburan", "Hiburan", Icons.Outlined.Movie, Color(0xFFEC407A), TransactionType.EXPENSE),
        CategoryInfo("kesehatan", "Kesehatan", Icons.Outlined.HealthAndSafety, Color(0xFF26A69A), TransactionType.EXPENSE),
        CategoryInfo("pendidikan", "Pendidikan", Icons.Outlined.School, Color(0xFF42A5F5), TransactionType.EXPENSE),
        CategoryInfo("hutang", "Bayar Hutang", Icons.Outlined.VolunteerActivism, Color(0xFF8D6E63), TransactionType.EXPENSE),
        CategoryInfo("lainnya_exp", "Lainnya", Icons.Outlined.MoreHoriz, Color(0xFF78909C), TransactionType.EXPENSE),
    )

    val incomeCategories = listOf(
        CategoryInfo("gaji", "Gaji", Icons.Outlined.Payments, Color(0xFF1AAE64), TransactionType.INCOME),
        CategoryInfo("bonus", "Bonus & Hadiah", Icons.Outlined.CardGiftcard, Color(0xFF0288D1), TransactionType.INCOME),
        CategoryInfo("investasi", "Investasi", Icons.Outlined.TrendingUp, Color(0xFF00897B), TransactionType.INCOME),
        CategoryInfo("pinjaman", "Terima Pinjaman", Icons.Outlined.VolunteerActivism, Color(0xFF5C6BC0), TransactionType.INCOME),
        CategoryInfo("lainnya_inc", "Lainnya", Icons.Outlined.MoreHoriz, Color(0xFF26A69A), TransactionType.INCOME),
    )

    val transferCategory = CategoryInfo(
        id = "transfer",
        name = "Transfer",
        icon = Icons.Outlined.SwapHoriz,
        color = Color(0xFF00897B),
        type = TransactionType.TRANSFER
    )

    private val allById: Map<String, CategoryInfo> =
        (expenseCategories + incomeCategories + transferCategory + allBudgetCategory)
            .associateBy { it.id }

    fun get(id: String): CategoryInfo =
        allById[id] ?: CategoryInfo(id, "Lainnya", Icons.Outlined.MoreHoriz, Color(0xFF78909C), TransactionType.EXPENSE)

    fun forType(type: TransactionType): List<CategoryInfo> = when (type) {
        TransactionType.EXPENSE -> expenseCategories
        TransactionType.INCOME -> incomeCategories
        TransactionType.TRANSFER -> listOf(transferCategory)
    }
}

object WalletIconCatalog {
    val options = listOf(
        WalletIconOption("wallet", "Dompet", Icons.Outlined.AccountBalanceWallet),
        WalletIconOption("bank", "Bank", Icons.Outlined.AccountBalance),
        WalletIconOption("ewallet", "E-Wallet", Icons.Outlined.Smartphone),
        WalletIconOption("savings", "Tabungan", Icons.Outlined.Savings),
        WalletIconOption("credit_card", "Kartu", Icons.Outlined.CreditCard),
        WalletIconOption("cash", "Tunai", Icons.Outlined.Payments),
    )

    val colorPalette = listOf(
        "#E67E22",
        "#1AAE64",
        "#0288D1",
        "#2C3E50",
        "#7E57C2",
        "#00897B",
        "#E55353",
        "#F59E0B",
    )

    val presets = listOf(
        WalletPreset("Dompet Besar", WalletType.CASH, "wallet", "#E67E22"),
        WalletPreset("Bank BCA", WalletType.BANK, "bank", "#0288D1"),
        WalletPreset("Bank Mandiri", WalletType.BANK, "bank", "#2C3E50"),
        WalletPreset("GoPay", WalletType.EWALLET, "ewallet", "#00897B"),
        WalletPreset("OVO", WalletType.EWALLET, "ewallet", "#7E57C2"),
        WalletPreset("DANA", WalletType.EWALLET, "ewallet", "#0288D1"),
        WalletPreset("Tabungan", WalletType.SAVINGS, "savings", "#1AAE64"),
    )

    fun iconFor(key: String): ImageVector =
        options.firstOrNull { it.key == key }?.icon ?: Icons.Outlined.AccountBalanceWallet

    fun parseColor(hex: String): Color = try {
        Color(android.graphics.Color.parseColor(hex))
    } catch (_: Exception) {
        Color(0xFFE67E22)
    }
}

data class BudgetProgress(
    val budget: Budget,
    val spentAmount: Long,
    val remainingAmount: Long,
    val fraction: Float,
    val dailySafeSpend: Long,
    val daysRemaining: Int,
    val isOverBudget: Boolean,
    val isWarning: Boolean
)

data class CategoryBreakdownItem(
    val category: CategoryInfo,
    val amount: Long,
    val percentage: Float,
    val count: Int
)

data class MonthlyBarItem(
    val yearMonth: String,
    val shortLabel: String,
    val income: Long,
    val expense: Long
)

data class DailyTransactionGroup(
    val dateEpochMillis: Long,
    val dayNumber: String,
    val titleLabel: String,
    val monthYearLabel: String,
    val netAmount: Long,
    val transactions: List<Transaction>
)

data class DailyCashflow(
    val day: Int,
    val income: Long,
    val expense: Long
) {
    val net: Long get() = income - expense
}
