import 'package:flutter/material.dart';

/// Shared button colors, sizes, and states for Marine Safe.
///
/// Primary actions use the brand cyan with deep-navy labels so the text
/// stays readable. Danger, inverse, outline, and text actions share the
/// same 14px radius, 48px tap height, and pressed / hover / disabled states.
class MarineButtons {
  MarineButtons._();

  /// Brand cyan used across the app.
  static const Color accent = Color(0xFF2CB6FF);

  /// Deep navy. Passes contrast on [accent] and on white.
  static const Color onAccent = Color(0xFF062033);

  /// Danger red dark enough for white labels.
  static const Color danger = Color(0xFFB42318);

  static const Color onDanger = Color(0xFFFFFFFF);

  static const double radius = 14;
  static const double minHeight = 48;

  static const EdgeInsets padding = EdgeInsets.symmetric(horizontal: 20, vertical: 14);

  static const TextStyle labelStyle = TextStyle(
    fontSize: 15,
    height: 1.2,
    fontWeight: FontWeight.w700,
    letterSpacing: 0.2,
  );

  static ThemeData theme() {
    return ThemeData.dark(useMaterial3: true).copyWith(
      elevatedButtonTheme: ElevatedButtonThemeData(style: primary()),
      filledButtonTheme: FilledButtonThemeData(style: primary()),
      outlinedButtonTheme: OutlinedButtonThemeData(style: outline()),
      textButtonTheme: TextButtonThemeData(style: text()),
      iconButtonTheme: IconButtonThemeData(style: icon()),
      floatingActionButtonTheme: const FloatingActionButtonThemeData(
        backgroundColor: accent,
        foregroundColor: onAccent,
        elevation: 2,
        focusElevation: 4,
        hoverElevation: 4,
        shape: CircleBorder(),
      ),
    );
  }

  /// Solid brand button. [background] defaults to [accent].
  static ButtonStyle primary({Color background = accent}) {
    final foreground = background.computeLuminance() <= 0.183 ? onDanger : onAccent;
    return _filled(background: background, foreground: foreground);
  }

  /// Destructive action. White label on a darker red.
  static ButtonStyle destructive() {
    return _filled(background: danger, foreground: onDanger);
  }

  /// White button with navy label. Used for "End trip" in the manage sheet.
  static ButtonStyle inverse() {
    return _filled(background: onDanger, foreground: onAccent);
  }

  /// Larger white stop control for the emergency beacon screen.
  static ButtonStyle emergency() {
    return _filled(
      background: onDanger,
      foreground: onAccent,
      padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 16),
      minimumSize: const Size(64, 56),
      textStyle: labelStyle.copyWith(
        fontSize: 20,
        fontWeight: FontWeight.w800,
        letterSpacing: 0.6,
      ),
    );
  }

  /// Accent-bordered secondary button.
  static ButtonStyle outline({Color accentColor = accent}) {
    return _outline(borderColor: accentColor.withValues(alpha: 0.75), tint: accentColor);
  }

  /// Quiet secondary button (Change, Edit, Disable).
  static ButtonStyle outlineNeutral() {
    return _outline(borderColor: Colors.white.withValues(alpha: 0.38), tint: Colors.white);
  }

  /// Text action. Accent label, 48px tap height.
  static ButtonStyle text({Color foreground = accent}) {
    return _text(foreground: foreground, compact: false);
  }

  /// Inline text action that stays in a tight row, with a 40px tap height.
  static ButtonStyle textCompact({Color foreground = accent}) {
    return _text(foreground: foreground, compact: true);
  }

  /// Plus / minus stepper. 52px circle so it is easy to tap.
  static ButtonStyle stepper() {
    return IconButton.styleFrom(
      minimumSize: const Size(52, 52),
      fixedSize: const Size(52, 52),
      backgroundColor: accent.withValues(alpha: 0.22),
      foregroundColor: Colors.white,
      disabledBackgroundColor: Colors.white.withValues(alpha: 0.08),
      disabledForegroundColor: Colors.white.withValues(alpha: 0.38),
      hoverColor: accent.withValues(alpha: 0.32),
      highlightColor: accent.withValues(alpha: 0.42),
      shape: const CircleBorder(),
    );
  }

  static ButtonStyle icon() {
    return ButtonStyle(
      overlayColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.pressed)) {
          return accent.withValues(alpha: 0.22);
        }
        if (states.contains(WidgetState.hovered) || states.contains(WidgetState.focused)) {
          return accent.withValues(alpha: 0.12);
        }
        return null;
      }),
    );
  }

  static ButtonStyle _filled({
    required Color background,
    required Color foreground,
    EdgeInsetsGeometry padding = const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
    Size minimumSize = const Size(64, minHeight),
    TextStyle textStyle = labelStyle,
  }) {
    final overlay = foreground == onDanger ? Colors.white : Colors.black;
    return ButtonStyle(
      elevation: const WidgetStatePropertyAll(0),
      shadowColor: const WidgetStatePropertyAll(Colors.transparent),
      backgroundColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return Colors.white.withValues(alpha: 0.12);
        }
        if (states.contains(WidgetState.pressed)) {
          return Color.lerp(background, overlay, 0.16)!;
        }
        if (states.contains(WidgetState.hovered)) {
          return Color.lerp(background, overlay, 0.08)!;
        }
        return background;
      }),
      foregroundColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return Colors.white.withValues(alpha: 0.38);
        }
        return foreground;
      }),
      iconColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return Colors.white.withValues(alpha: 0.38);
        }
        return foreground;
      }),
      overlayColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.pressed)) {
          return overlay.withValues(alpha: 0.12);
        }
        if (states.contains(WidgetState.hovered) || states.contains(WidgetState.focused)) {
          return overlay.withValues(alpha: 0.08);
        }
        return null;
      }),
      padding: WidgetStatePropertyAll(padding),
      minimumSize: WidgetStatePropertyAll(minimumSize),
      tapTargetSize: MaterialTapTargetSize.padded,
      shape: const WidgetStatePropertyAll(
        RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(radius))),
      ),
      textStyle: WidgetStatePropertyAll(textStyle),
      side: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.focused)) {
          return BorderSide(color: foreground.withValues(alpha: 0.85), width: 2);
        }
        return BorderSide.none;
      }),
    );
  }

  static ButtonStyle _outline({required Color borderColor, required Color tint}) {
    return ButtonStyle(
      elevation: const WidgetStatePropertyAll(0),
      shadowColor: const WidgetStatePropertyAll(Colors.transparent),
      backgroundColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) return Colors.transparent;
        if (states.contains(WidgetState.pressed)) return tint.withValues(alpha: 0.16);
        if (states.contains(WidgetState.hovered)) return tint.withValues(alpha: 0.08);
        return Colors.transparent;
      }),
      foregroundColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return Colors.white.withValues(alpha: 0.38);
        }
        return Colors.white;
      }),
      iconColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return Colors.white.withValues(alpha: 0.38);
        }
        return Colors.white;
      }),
      overlayColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.pressed)) return tint.withValues(alpha: 0.14);
        if (states.contains(WidgetState.hovered) || states.contains(WidgetState.focused)) {
          return tint.withValues(alpha: 0.08);
        }
        return null;
      }),
      side: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return BorderSide(color: Colors.white.withValues(alpha: 0.16));
        }
        final strong = states.contains(WidgetState.pressed) ||
            states.contains(WidgetState.focused) ||
            states.contains(WidgetState.hovered);
        return BorderSide(color: strong ? tint : borderColor, width: 1.5);
      }),
      padding: const WidgetStatePropertyAll(padding),
      minimumSize: const WidgetStatePropertyAll(Size(64, minHeight)),
      tapTargetSize: MaterialTapTargetSize.padded,
      shape: const WidgetStatePropertyAll(
        RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(radius))),
      ),
      textStyle: const WidgetStatePropertyAll(labelStyle),
    );
  }

  static ButtonStyle _text({required Color foreground, required bool compact}) {
    return ButtonStyle(
      elevation: const WidgetStatePropertyAll(0),
      backgroundColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) return Colors.transparent;
        if (states.contains(WidgetState.pressed)) return foreground.withValues(alpha: 0.16);
        if (states.contains(WidgetState.hovered)) return foreground.withValues(alpha: 0.08);
        return Colors.transparent;
      }),
      foregroundColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return Colors.white.withValues(alpha: 0.38);
        }
        return foreground;
      }),
      iconColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.disabled)) {
          return Colors.white.withValues(alpha: 0.38);
        }
        return foreground;
      }),
      overlayColor: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.pressed)) return foreground.withValues(alpha: 0.14);
        if (states.contains(WidgetState.hovered) || states.contains(WidgetState.focused)) {
          return foreground.withValues(alpha: 0.08);
        }
        return null;
      }),
      padding: WidgetStatePropertyAll(
        compact
            ? const EdgeInsets.symmetric(horizontal: 10, vertical: 8)
            : const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      ),
      minimumSize: WidgetStatePropertyAll(compact ? const Size(48, 40) : const Size(48, minHeight)),
      tapTargetSize: compact ? MaterialTapTargetSize.shrinkWrap : MaterialTapTargetSize.padded,
      shape: const WidgetStatePropertyAll(
        RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(radius))),
      ),
      textStyle: WidgetStatePropertyAll(
        compact ? labelStyle.copyWith(fontSize: 13, letterSpacing: 0.1) : labelStyle,
      ),
    );
  }
}
