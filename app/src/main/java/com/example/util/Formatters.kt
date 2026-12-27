package com.example.util

import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.Calendar
import java.util.Locale
import kotlin.math.abs
import kotlin.math.roundToLong

object CurrencyFormatter {
    private val symbols = DecimalFormatSymbols(Locale("id", "ID")).apply {
        groupingSeparator = '.'
        decimalSeparator = ','
    }
    private val numberFormat = DecimalFormat("#,##0", symbols)

    fun formatRupiah(amount: Long, showPlus: Boolean = false, masked: Boolean = false): String {
        if (masked) return "Rp ••••••"
        val formatted = numberFormat.format(abs(amount))
        return when {
            amount < 0 -> "-Rp $formatted"
            amount > 0 && showPlus -> "+Rp $formatted"
            else -> "Rp $formatted"
        }
    }

    fun formatNumberOnly(amount: Long): String = numberFormat.format(abs(amount))

    fun formatCompact(amount: Long): String {
        val absVal = abs(amount)
        val prefix = if (amount < 0) "-" else ""
        return when {
            absVal >= 1_000_000_000L -> {
                val v = absVal / 1_000_000_000.0
                "${prefix}${formatShortDecimal(v)}M"
            }
            absVal >= 1_000_000L -> {
                val v = absVal / 1_000_000.0
                "${prefix}${formatShortDecimal(v)} jt"
            }
            absVal >= 1_000L -> {
                val v = absVal / 1_000.0
                "${prefix}${formatShortDecimal(v)} rb"
            }
            else -> "${prefix}$absVal"
        }
    }

    private fun formatShortDecimal(value: Double): String {
        val rounded = (value * 10.0).roundToLong() / 10.0
        return if (rounded % 1.0 == 0.0) {
            rounded.toLong().toString()
        } else {
            String.format(Locale("id", "ID"), "%.1f", rounded)
        }
    }
}

object DateUtilsId {
    private val monthNames = listOf(
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    )
    private val shortMonths = listOf(
        "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
        "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
    )
    private val dayNames = listOf(
        "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"
    )

    fun currentYearMonth(): String {
        val cal = Calendar.getInstance()
        return String.format(Locale.US, "%04d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1)
    }

    fun yearMonthFromMillis(millis: Long): String {
        val cal = Calendar.getInstance().apply { timeInMillis = millis }
        return String.format(Locale.US, "%04d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1)
    }

    fun todayStartMillis(): Long {
        val cal = Calendar.getInstance()
        cal.set(Calendar.HOUR_OF_DAY, 12)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        return cal.timeInMillis
    }

    fun addDays(millis: Long, delta: Int): Long {
        val cal = Calendar.getInstance().apply { timeInMillis = millis }
        cal.add(Calendar.DAY_OF_MONTH, delta)
        return cal.timeInMillis
    }

    fun shiftYearMonth(ym: String, deltaMonths: Int): String {
        val (year, month) = parseYearMonth(ym)
        val cal = Calendar.getInstance().apply {
            set(Calendar.YEAR, year)
            set(Calendar.MONTH, month - 1)
            set(Calendar.DAY_OF_MONTH, 1)
            add(Calendar.MONTH, deltaMonths)
        }
        return String.format(Locale.US, "%04d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1)
    }

    fun parseYearMonth(ym: String): Pair<Int, Int> {
        val parts = ym.split("-")
        if (parts.size != 2) {
            val cal = Calendar.getInstance()
            return cal.get(Calendar.YEAR) to (cal.get(Calendar.MONTH) + 1)
        }
        val y = parts[0].toIntOrNull() ?: Calendar.getInstance().get(Calendar.YEAR)
        val m = (parts[1].toIntOrNull() ?: 1).coerceIn(1, 12)
        return y to m
    }

    fun formatMonthYear(ym: String): String {
        val (y, m) = parseYearMonth(ym)
        return "${monthNames[m - 1]} $y"
    }

    fun formatShortMonth(ym: String): String {
        val (_, m) = parseYearMonth(ym)
        return shortMonths[m - 1]
    }

    fun daysInMonth(ym: String): Int {
        val (y, m) = parseYearMonth(ym)
        val cal = Calendar.getInstance().apply {
            set(Calendar.YEAR, y)
            set(Calendar.MONTH, m - 1)
            set(Calendar.DAY_OF_MONTH, 1)
        }
        return cal.getActualMaximum(Calendar.DAY_OF_MONTH)
    }

    fun firstDayOfWeekOffset(ym: String): Int {
        // 0 = Monday .. 6 = Sunday
        val (y, m) = parseYearMonth(ym)
        val cal = Calendar.getInstance().apply {
            set(Calendar.YEAR, y)
            set(Calendar.MONTH, m - 1)
            set(Calendar.DAY_OF_MONTH, 1)
        }
        val dow = cal.get(Calendar.DAY_OF_WEEK) // Sun=1, Mon=2..Sat=7
        return (dow + 5) % 7
    }

    fun dayOfMonth(millis: Long): Int {
        val cal = Calendar.getInstance().apply { timeInMillis = millis }
        return cal.get(Calendar.DAY_OF_MONTH)
    }

    fun daysRemainingInMonth(ym: String): Int {
        val total = daysInMonth(ym)
        val cur = currentYearMonth()
        return when {
            ym > cur -> total
            ym < cur -> 0
            else -> {
                val today = Calendar.getInstance().get(Calendar.DAY_OF_MONTH)
                (total - today + 1).coerceAtLeast(1)
            }
        }
    }

    fun currentDayForMonth(ym: String): Int {
        val cur = currentYearMonth()
        return when {
            ym == cur -> Calendar.getInstance().get(Calendar.DAY_OF_MONTH)
            ym < cur -> daysInMonth(ym)
            else -> 1
        }
    }

    fun formatAxisDate(day: Int, ym: String): String {
        val (_, m) = parseYearMonth(ym)
        return String.format(Locale.US, "%02d/%02d", day, m)
    }

    fun formatFullDate(millis: Long): String {
        val cal = Calendar.getInstance().apply { timeInMillis = millis }
        val dow = dayNames[cal.get(Calendar.DAY_OF_WEEK) - 1]
        val d = cal.get(Calendar.DAY_OF_MONTH)
        val m = cal.get(Calendar.MONTH) + 1
        val y = cal.get(Calendar.YEAR)
        return String.format(Locale.US, "%s, %02d/%02d/%04d", dow, d, m, y)
    }

    fun formatDayHeaderTitle(millis: Long): String {
        val target = Calendar.getInstance().apply { timeInMillis = millis }
        val today = Calendar.getInstance()
        val yesterday = Calendar.getInstance().apply { add(Calendar.DAY_OF_MONTH, -1) }
        val tomorrow = Calendar.getInstance().apply { add(Calendar.DAY_OF_MONTH, 1) }

        return when {
            isSameDay(target, today) -> "Hari ini"
            isSameDay(target, yesterday) -> "Kemarin"
            isSameDay(target, tomorrow) -> "Besok"
            else -> dayNames[target.get(Calendar.DAY_OF_WEEK) - 1]
        }
    }

    fun formatDayNumber(millis: Long): String {
        val cal = Calendar.getInstance().apply { timeInMillis = millis }
        return String.format(Locale.US, "%02d", cal.get(Calendar.DAY_OF_MONTH))
    }

    fun dayKeyMillis(millis: Long): Long {
        val cal = Calendar.getInstance().apply {
            timeInMillis = millis
            set(Calendar.HOUR_OF_DAY, 12)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        return cal.timeInMillis
    }

    private fun isSameDay(a: Calendar, b: Calendar): Boolean =
        a.get(Calendar.YEAR) == b.get(Calendar.YEAR) &&
            a.get(Calendar.DAY_OF_YEAR) == b.get(Calendar.DAY_OF_YEAR)
}

/**
 * Safe recursive-descent arithmetic expression evaluator for the built-in keypad.
 * Supports +, -, *, / (and unicode ×, ÷, −) with operator precedence.
 */
object ExpressionEvaluator {
    fun hasOperator(expr: String): Boolean {
        val cleaned = normalize(expr)
        return cleaned.drop(1).any { it == '+' || it == '-' || it == '*' || it == '/' }
    }

    fun evaluate(expr: String): Long? {
        val cleaned = normalize(expr).trim()
            .trimEnd('+', '-', '*', '/')
        if (cleaned.isEmpty()) return 0L
        return try {
            val result = Parser(cleaned).parseExpression()
            if (result.isNaN() || result.isInfinite()) null
            else result.roundToLong().coerceIn(0L, 1_000_000_000_000_000L)
        } catch (_: Exception) {
            null
        }
    }

    fun formatDisplay(expr: String): String {
        if (expr.isEmpty()) return "0"
        return expr.replace("*", " × ").replace("/", " ÷ ").replace("+", " + ").replace("-", " − ")
            .replace(Regex("\\s+"), " ").trim()
    }

    private fun normalize(expr: String): String =
        expr.replace("×", "*").replace("÷", "/").replace("−", "-").replace(" ", "")

    private class Parser(private val input: String) {
        private var pos = 0

        fun parseExpression(): Double {
            var value = parseTerm()
            while (pos < input.length) {
                when (input[pos]) {
                    '+' -> { pos++; value += parseTerm() }
                    '-' -> { pos++; value -= parseTerm() }
                    else -> break
                }
            }
            return value
        }

        private fun parseTerm(): Double {
            var value = parseFactor()
            while (pos < input.length) {
                when (input[pos]) {
                    '*' -> { pos++; value *= parseFactor() }
                    '/' -> {
                        pos++
                        val divisor = parseFactor()
                        value = if (divisor == 0.0) 0.0 else value / divisor
                    }
                    else -> break
                }
            }
            return value
        }

        private fun parseFactor(): Double {
            if (pos < input.length && input[pos] == '-') {
                pos++
                return -parseFactor()
            }
            if (pos < input.length && input[pos] == '+') {
                pos++
                return parseFactor()
            }
            val start = pos
            while (pos < input.length && (input[pos].isDigit() || input[pos] == '.')) {
                pos++
            }
            if (start == pos) return 0.0
            return input.substring(start, pos).toDoubleOrNull() ?: 0.0
        }
    }
}
