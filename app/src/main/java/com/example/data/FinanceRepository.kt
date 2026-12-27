package com.example.data

import android.content.Context
import com.example.R
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await

class FinanceRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String =
        auth.currentUser?.uid
            ?: throw IllegalStateException("Silakan masuk dengan Google terlebih dahulu.")

    private fun userDoc(uid: String) = db.collection("users").document(uid)
    private fun walletsCol(uid: String) = userDoc(uid).collection("wallets")
    private fun transactionsCol(uid: String) = userDoc(uid).collection("transactions")
    private fun budgetsCol(uid: String) = userDoc(uid).collection("budgets")

    fun observeProfile(uid: String): Flow<UserProfile?> = flow {
        val path = "users/$uid"
        emitAll(
            userDoc(uid).snapshots()
                .map { snapshot ->
                    if (snapshot.exists()) {
                        snapshot.toObject(UserProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    } else null
                }
                .catch { error ->
                    logIfActiveFirestoreError(error, OperationType.GET, path, uid)
                    throw error
                }
        )
    }

    fun observeWallets(uid: String): Flow<List<Wallet>> = flow {
        val path = "users/$uid/wallets"
        emitAll(
            walletsCol(uid).snapshots()
                .map { snapshot ->
                    snapshot.toObjects(Wallet::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedBy { it.createdAt?.toDate()?.time ?: Long.MAX_VALUE }
                }
                .catch { error ->
                    logIfActiveFirestoreError(error, OperationType.LIST, path, uid)
                    throw error
                }
        )
    }

    fun observeTransactions(uid: String): Flow<List<Transaction>> = flow {
        val path = "users/$uid/transactions"
        emitAll(
            transactionsCol(uid).snapshots()
                .map { snapshot ->
                    snapshot.toObjects(Transaction::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedWith(
                            compareByDescending<Transaction> { it.dateEpochMillis }
                                .thenByDescending { it.createdAt?.toDate()?.time ?: 0L }
                        )
                }
                .catch { error ->
                    logIfActiveFirestoreError(error, OperationType.LIST, path, uid)
                    throw error
                }
        )
    }

    fun observeBudgets(uid: String): Flow<List<Budget>> = flow {
        val path = "users/$uid/budgets"
        emitAll(
            budgetsCol(uid).snapshots()
                .map { snapshot ->
                    snapshot.toObjects(Budget::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedBy { if (it.categoryId == "ALL") "" else it.categoryId }
                }
                .catch { error ->
                    logIfActiveFirestoreError(error, OperationType.LIST, path, uid)
                    throw error
                }
        )
    }

    suspend fun ensureUserProfile(displayName: String): Result<Unit> {
        var docPath = "users/unknown"
        return try {
            val uid = requireUserId()
            val ref = userDoc(uid)
            docPath = ref.path
            val snap = ref.get().await()
            if (!snap.exists()) {
                val safeName = displayName.trim().take(100)
                val payload = mapOf(
                    "userId" to uid,
                    "displayName" to safeName,
                    "hideBalance" to false,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
                ref.set(payload).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun updateHideBalance(hideBalance: Boolean): Result<Unit> {
        var docPath = "users/unknown"
        return try {
            val uid = requireUserId()
            val ref = userDoc(uid)
            docPath = ref.path
            val snap = ref.get().await()
            if (!snap.exists()) {
                val safeName = (auth.currentUser?.displayName ?: "").take(100)
                ref.set(
                    mapOf(
                        "userId" to uid,
                        "displayName" to safeName,
                        "hideBalance" to hideBalance,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            } else {
                ref.update(
                    mapOf(
                        "hideBalance" to hideBalance,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun saveWallet(
        existingId: String?,
        name: String,
        initialBalance: Long,
        iconKey: String,
        colorHex: String,
        walletType: WalletType,
        includeInTotal: Boolean
    ): Result<String> {
        val cleanName = name.trim()
        require(cleanName.isNotEmpty() && cleanName.length <= 60) {
            "Nama dompet harus 1–60 karakter."
        }
        require(initialBalance in -1_000_000_000_000_000L..1_000_000_000_000_000L) {
            "Saldo awal melebihi batas."
        }
        val safeHex = if (colorHex.matches(Regex("^#[0-9A-Fa-f]{6}$"))) colorHex else "#E67E22"
        val safeIcon = iconKey.take(40).ifBlank { "wallet" }

        var docPath = "users/unknown/wallets"
        val isCreate = existingId.isNullOrBlank()
        return try {
            val uid = requireUserId()
            val ref = if (isCreate) walletsCol(uid).document() else walletsCol(uid).document(existingId!!)
            docPath = ref.path
            if (isCreate) {
                ref.set(
                    mapOf(
                        "name" to cleanName,
                        "initialBalance" to initialBalance,
                        "iconKey" to safeIcon,
                        "colorHex" to safeHex,
                        "walletType" to walletType.name,
                        "includeInTotal" to includeInTotal,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            } else {
                ref.update(
                    mapOf(
                        "name" to cleanName,
                        "initialBalance" to initialBalance,
                        "iconKey" to safeIcon,
                        "colorHex" to safeHex,
                        "walletType" to walletType.name,
                        "includeInTotal" to includeInTotal,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
            Result.success(ref.id)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (isCreate) OperationType.CREATE else OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun deleteWallet(walletId: String): Result<Unit> {
        var docPath = "users/unknown/wallets/$walletId"
        return try {
            val uid = requireUserId()
            require(walletId.isNotBlank()) { "ID dompet tidak valid." }
            val ref = walletsCol(uid).document(walletId)
            docPath = ref.path
            ref.delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    suspend fun createStarterWallets(): Result<Unit> {
        var docPath = "users/unknown/wallets"
        return try {
            val uid = requireUserId()
            docPath = "users/$uid/wallets"
            val batch = db.batch()
            val starters = listOf(
                Triple("Dompet Besar", WalletType.CASH, "#E67E22" to "wallet"),
                Triple("Bank BCA", WalletType.BANK, "#0288D1" to "bank"),
                Triple("GoPay", WalletType.EWALLET, "#00897B" to "ewallet"),
            )
            starters.forEach { (name, type, visual) ->
                val ref = walletsCol(uid).document()
                batch.set(
                    ref,
                    mapOf(
                        "name" to name,
                        "initialBalance" to 0L,
                        "iconKey" to visual.second,
                        "colorHex" to visual.first,
                        "walletType" to type.name,
                        "includeInTotal" to true,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
            }
            batch.commit().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    suspend fun saveTransaction(
        existingId: String?,
        type: TransactionType,
        amount: Long,
        walletId: String,
        toWalletId: String?,
        categoryId: String,
        note: String,
        dateEpochMillis: Long,
        yearMonth: String
    ): Result<Unit> {
        require(amount in 1L..1_000_000_000_000_000L) { "Nominal harus lebih dari 0." }
        require(walletId.isNotBlank()) { "Pilih dompet terlebih dahulu." }
        if (type == TransactionType.TRANSFER) {
            require(!toWalletId.isNullOrBlank() && toWalletId != walletId) {
                "Pilih dompet tujuan yang berbeda."
            }
        }
        val safeNote = note.trim().take(300)
        val safeCategory = categoryId.trim().take(64).ifBlank {
            if (type == TransactionType.TRANSFER) "transfer" else "jajan"
        }
        require(dateEpochMillis > 0L) { "Tanggal tidak valid." }

        var docPath = "users/unknown/transactions"
        val isCreate = existingId.isNullOrBlank()
        return try {
            val uid = requireUserId()
            val ref = if (isCreate) transactionsCol(uid).document() else transactionsCol(uid).document(existingId!!)
            docPath = ref.path
            val baseMap = mutableMapOf<String, Any>(
                "type" to type.name,
                "amount" to amount,
                "walletId" to walletId,
                "categoryId" to safeCategory,
                "note" to safeNote,
                "dateEpochMillis" to dateEpochMillis,
                "yearMonth" to yearMonth,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            if (type == TransactionType.TRANSFER && !toWalletId.isNullOrBlank()) {
                baseMap["toWalletId"] = toWalletId
            } else if (!isCreate) {
                // Explicitly clear toWalletId if edited from TRANSFER to EXPENSE/INCOME
                baseMap["toWalletId"] = ""
            }
            if (isCreate) {
                baseMap["createdAt"] = FieldValue.serverTimestamp()
                ref.set(baseMap).await()
            } else {
                ref.update(baseMap).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (isCreate) OperationType.CREATE else OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun deleteTransaction(transactionId: String): Result<Unit> {
        var docPath = "users/unknown/transactions/$transactionId"
        return try {
            val uid = requireUserId()
            require(transactionId.isNotBlank()) { "ID transaksi tidak valid." }
            val ref = transactionsCol(uid).document(transactionId)
            docPath = ref.path
            ref.delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    suspend fun saveBudget(
        existingId: String?,
        categoryId: String,
        walletId: String,
        limitAmount: Long,
        yearMonth: String,
        repeatMonthly: Boolean
    ): Result<Unit> {
        require(limitAmount in 1L..1_000_000_000_000_000L) { "Nominal anggaran harus lebih dari 0." }
        val safeCategory = categoryId.trim().take(64).ifBlank { "ALL" }
        val safeWallet = walletId.trim().take(128).ifBlank { "ALL" }

        var docPath = "users/unknown/budgets"
        val isCreate = existingId.isNullOrBlank()
        return try {
            val uid = requireUserId()
            val ref = if (isCreate) budgetsCol(uid).document() else budgetsCol(uid).document(existingId!!)
            docPath = ref.path
            if (isCreate) {
                ref.set(
                    mapOf(
                        "categoryId" to safeCategory,
                        "walletId" to safeWallet,
                        "limitAmount" to limitAmount,
                        "yearMonth" to yearMonth,
                        "repeatMonthly" to repeatMonthly,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            } else {
                ref.update(
                    mapOf(
                        "categoryId" to safeCategory,
                        "walletId" to safeWallet,
                        "limitAmount" to limitAmount,
                        "yearMonth" to yearMonth,
                        "repeatMonthly" to repeatMonthly,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (isCreate) OperationType.CREATE else OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun deleteBudget(budgetId: String): Result<Unit> {
        var docPath = "users/unknown/budgets/$budgetId"
        return try {
            val uid = requireUserId()
            require(budgetId.isNotBlank()) { "ID anggaran tidak valid." }
            val ref = budgetsCol(uid).document(budgetId)
            docPath = ref.path
            ref.delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    suspend fun copyBudgetsToMonth(sourceBudgets: List<Budget>, targetYearMonth: String): Result<Int> {
        var docPath = "users/unknown/budgets"
        return try {
            val uid = requireUserId()
            docPath = "users/$uid/budgets"
            if (sourceBudgets.isEmpty()) return Result.success(0)
            val batch = db.batch()
            sourceBudgets.forEach { budget ->
                val ref = budgetsCol(uid).document()
                batch.set(
                    ref,
                    mapOf(
                        "categoryId" to budget.categoryId,
                        "walletId" to budget.walletId,
                        "limitAmount" to budget.limitAmount,
                        "yearMonth" to targetYearMonth,
                        "repeatMonthly" to budget.repeatMonthly,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
            }
            batch.commit().await()
            Result.success(sourceBudgets.size)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    private fun logIfActiveFirestoreError(
        error: Throwable,
        operationType: OperationType,
        path: String,
        expectedUid: String
    ) {
        val firestoreError = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreError == null && error is CancellationException) return
        val exceptionToLog = firestoreError ?: (error as? Exception)
        if (exceptionToLog != null && auth.currentUser?.uid == expectedUid) {
            handleFirestoreError(exceptionToLog, operationType, path)
        }
    }
}
