import 'package:google_fonts/google_fonts.dart';
import 'package:material_ui/material_ui.dart';

abstract final class AppTheme {
  static const deepNavy = Color(0xFF16213E);
  static const teal = Color(0xFF0F766E);
  static const mint = Color(0xFF5EEAD4);
  static const cream = Color(0xFFFFF8ED);
  static const coral = Color(0xFFF97360);

  static const _lightSurface = Color(0xFFFFFFFF);
  static const _darkSurface = Color(0xFF1F2D52);
  static const _lightOutline = Color(0xFFCBD5E1);
  static const _darkOutline = Color(0xFF334155);

  static TextTheme _interTextTheme(TextTheme base, Color color) =>
      GoogleFonts.interTextTheme(base).apply(bodyColor: color, displayColor: color);

  static ThemeData get light {
    final base = ThemeData.light(useMaterial3: true);
    return ThemeData(
        useMaterial3: true,
        textTheme: _interTextTheme(base.textTheme, deepNavy),
        colorScheme: const ColorScheme.light(
          primary: teal,
          onPrimary: Colors.white,
          primaryContainer: mint,
          onPrimaryContainer: deepNavy,
          secondary: coral,
          onSecondary: Colors.white,
          secondaryContainer: Color(0xFFFFE5E0),
          onSecondaryContainer: deepNavy,
          surface: _lightSurface,
          onSurface: deepNavy,
          outline: _lightOutline,
        ),
        scaffoldBackgroundColor: cream,
        appBarTheme: const AppBarTheme(
          backgroundColor: deepNavy,
          foregroundColor: cream,
          elevation: 0,
        ),
        cardTheme: const CardThemeData(
          color: _lightSurface,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(16)),
            side: BorderSide(color: _lightOutline, width: 1),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: _lightSurface,
          labelStyle: const TextStyle(color: deepNavy),
          hintStyle: TextStyle(color: deepNavy.withValues(alpha: 0.6)),
          enabledBorder: const OutlineInputBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
            borderSide: BorderSide(color: _lightOutline, width: 1.5),
          ),
          focusedBorder: const OutlineInputBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
            borderSide: BorderSide(color: teal, width: 2),
          ),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: teal,
            foregroundColor: Colors.white,
            minimumSize: const Size(0, 48),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        ),
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            foregroundColor: deepNavy,
            side: const BorderSide(color: deepNavy, width: 1.5),
            minimumSize: const Size(0, 48),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        ),
        navigationBarTheme: NavigationBarThemeData(
          backgroundColor: deepNavy,
          indicatorColor: mint,
          iconTheme: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return const IconThemeData(color: deepNavy);
            }
            return const IconThemeData(color: cream);
          }),
          labelTextStyle: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return GoogleFonts.inter(color: mint, fontWeight: FontWeight.w600, fontSize: 12);
            }
            return GoogleFonts.inter(color: cream, fontWeight: FontWeight.w500, fontSize: 12);
          }),
        ),
      );
  }

  static ThemeData get dark {
    final base = ThemeData.dark(useMaterial3: true);
    return ThemeData(
        useMaterial3: true,
        textTheme: _interTextTheme(base.textTheme, cream),
        colorScheme: const ColorScheme.dark(
          primary: mint,
          onPrimary: deepNavy,
          primaryContainer: teal,
          onPrimaryContainer: cream,
          secondary: coral,
          onSecondary: deepNavy,
          surface: _darkSurface,
          onSurface: cream,
          outline: _darkOutline,
        ),
        scaffoldBackgroundColor: deepNavy,
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF0F172A),
          foregroundColor: cream,
          elevation: 0,
        ),
        cardTheme: const CardThemeData(
          color: _darkSurface,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.all(Radius.circular(16)),
            side: BorderSide(color: _darkOutline, width: 1),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: _darkSurface,
          labelStyle: const TextStyle(color: cream),
          hintStyle: TextStyle(color: cream.withValues(alpha: 0.7)),
          enabledBorder: const OutlineInputBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
            borderSide: BorderSide(color: _darkOutline, width: 1.5),
          ),
          focusedBorder: const OutlineInputBorder(
            borderRadius: BorderRadius.all(Radius.circular(12)),
            borderSide: BorderSide(color: mint, width: 2),
          ),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: mint,
            foregroundColor: deepNavy,
            minimumSize: const Size(0, 48),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        ),
        navigationBarTheme: NavigationBarThemeData(
          backgroundColor: const Color(0xFF0F172A),
          indicatorColor: teal,
          iconTheme: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return const IconThemeData(color: cream);
            }
            return IconThemeData(color: cream.withValues(alpha: 0.75));
          }),
          labelTextStyle: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return GoogleFonts.inter(color: mint, fontWeight: FontWeight.w600, fontSize: 12);
            }
            return GoogleFonts.inter(color: cream.withValues(alpha: 0.8), fontWeight: FontWeight.w500, fontSize: 12);
          }),
        ),
      );
  }
}
