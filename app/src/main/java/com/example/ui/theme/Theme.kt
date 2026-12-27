package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val LightColorScheme = lightColorScheme(
    primary = EmeraldPrimary,
    onPrimary = Color.White,
    primaryContainer = EmeraldContainer,
    onPrimaryContainer = OnEmeraldContainer,
    secondary = IncomeBlue,
    onSecondary = Color.White,
    secondaryContainer = IncomeBlueContainer,
    onSecondaryContainer = Color(0xFF01476E),
    tertiary = ExpenseCoral,
    onTertiary = Color.White,
    tertiaryContainer = ExpenseCoralContainer,
    onTertiaryContainer = Color(0xFF7A1C1C),
    background = LightBackground,
    onBackground = LightTextPrimary,
    surface = LightSurface,
    onSurface = LightTextPrimary,
    surfaceVariant = LightSurfaceVariant,
    onSurfaceVariant = LightTextSecondary,
    outline = LightOutline,
    outlineVariant = LightOutlineStrong,
    error = ExpenseCoral,
    onError = Color.White,
    errorContainer = ExpenseCoralContainer,
    onErrorContainer = Color(0xFF7A1C1C),
)

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFF34D17C),
    onPrimary = Color(0xFF052E18),
    primaryContainer = Color(0xFF0F4D2A),
    onPrimaryContainer = Color(0xFFB7F4D0),
    secondary = Color(0xFF4FC3F7),
    onSecondary = Color(0xFF00354E),
    secondaryContainer = Color(0xFF084B6E),
    onSecondaryContainer = Color(0xFFC8EEFF),
    tertiary = Color(0xFFFF7A7A),
    onTertiary = Color(0xFF4A0E0E),
    tertiaryContainer = Color(0xFF691C1C),
    onTertiaryContainer = Color(0xFFFFDAD9),
    background = DarkBackground,
    onBackground = DarkTextPrimary,
    surface = DarkSurface,
    onSurface = DarkTextPrimary,
    surfaceVariant = DarkSurfaceVariant,
    onSurfaceVariant = DarkTextSecondary,
    outline = DarkOutline,
    outlineVariant = Color(0xFF3D4E46),
    error = Color(0xFFFF7A7A),
    onError = Color(0xFF4A0E0E),
)

val AppShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun DompetKuTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography = AppTypography,
        shapes = AppShapes,
        content = content
    )
}
