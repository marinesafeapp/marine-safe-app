import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:marine_safe_app_fixed/screens/emergency_beacon_screen.dart';
import 'package:marine_safe_app_fixed/screens/home/widgets/start_end_trip_button.dart';
import 'package:marine_safe_app_fixed/screens/name_setup_screen.dart';
import 'package:marine_safe_app_fixed/theme/marine_buttons.dart';

void main() {
  test('primary, danger, and disabled colors stay distinct and readable', () {
    final primary = MarineButtons.primary();
    final danger = MarineButtons.destructive();
    final idle = <WidgetState>{};
    final pressed = <WidgetState>{WidgetState.pressed};
    final hovered = <WidgetState>{WidgetState.hovered};
    final disabled = <WidgetState>{WidgetState.disabled};

    expect(primary.backgroundColor!.resolve(idle), MarineButtons.accent);
    expect(primary.foregroundColor!.resolve(idle), MarineButtons.onAccent);
    expect(primary.backgroundColor!.resolve(pressed), isNot(MarineButtons.accent));
    expect(primary.backgroundColor!.resolve(hovered), isNot(MarineButtons.accent));
    expect(primary.backgroundColor!.resolve(disabled), isNot(MarineButtons.accent));
    expect(primary.foregroundColor!.resolve(disabled), isNot(MarineButtons.onAccent));

    expect(danger.backgroundColor!.resolve(idle), MarineButtons.danger);
    expect(danger.foregroundColor!.resolve(idle), MarineButtons.onDanger);
    expect(danger.backgroundColor!.resolve(pressed), isNot(MarineButtons.danger));

    final shape = primary.shape!.resolve(idle)! as RoundedRectangleBorder;
    expect(shape.borderRadius, BorderRadius.circular(MarineButtons.radius));
    expect(primary.minimumSize!.resolve(idle)!.height, MarineButtons.minHeight);

    final outline = MarineButtons.outline();
    expect(outline.backgroundColor!.resolve(idle), Colors.transparent);
    expect(outline.foregroundColor!.resolve(idle), Colors.white);
    expect(outline.side!.resolve(pressed)!.width, 1.5);

    final theme = MarineButtons.theme();
    expect(theme.elevatedButtonTheme.style!.backgroundColor!.resolve(idle), MarineButtons.accent);
    expect(theme.filledButtonTheme.style!.backgroundColor!.resolve(idle), MarineButtons.accent);
    expect(theme.textButtonTheme.style!.foregroundColor!.resolve(idle), MarineButtons.accent);
    expect(theme.floatingActionButtonTheme.backgroundColor, MarineButtons.accent);
    expect(theme.floatingActionButtonTheme.foregroundColor, MarineButtons.onAccent);
  });

  testWidgets('start and end trip buttons use the shared styles', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: MarineButtons.theme(),
        home: Scaffold(
          body: Column(
            children: [
              StartEndTripButton(tripActive: false, onPressed: () {}),
              StartEndTripButton(tripActive: true, onPressed: () {}),
              ElevatedButton(onPressed: null, child: const Text('Disabled')),
            ],
          ),
        ),
      ),
    );

    expect(find.text('Start trip'), findsOneWidget);
    expect(find.text('End trip'), findsOneWidget);
    expect(find.text('Disabled'), findsOneWidget);

    final start = tester.widget<ElevatedButton>(
      find.widgetWithText(ElevatedButton, 'Start trip'),
    );
    final end = tester.widget<ElevatedButton>(
      find.widgetWithText(ElevatedButton, 'End trip'),
    );
    expect(start.style!.backgroundColor!.resolve(<WidgetState>{}), MarineButtons.accent);
    expect(end.style!.backgroundColor!.resolve(<WidgetState>{}), MarineButtons.danger);

    await tester.pumpWidget(
      MaterialApp(
        theme: MarineButtons.theme(),
        home: Scaffold(
          body: Column(
            children: [
              StartEndTripButton(tripActive: false, onPressed: () {}),
              StartEndTripButton(tripActive: true, onPressed: () {}),
              const ElevatedButton(onPressed: null, child: Text('Disabled')),
            ],
          ),
        ),
      ),
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('button gallery and real screens render', (tester) async {
    tester.view.physicalSize = const Size(390, 1600);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(
      MaterialApp(
        theme: MarineButtons.theme(),
        home: const ButtonPreview(),
      ),
    );
    await tester.pump();
    expect(find.text('Create Profile'), findsOneWidget);
    expect(find.text('Saving...'), findsOneWidget);

    await tester.press(find.text('Create Profile'));
    await tester.pump(const Duration(milliseconds: 80));
    expect(tester.takeException(), isNull);
    await tester.pumpAndSettle();

    await tester.pumpWidget(
      MaterialApp(
        theme: MarineButtons.theme(),
        home: const NameSetupScreen(),
      ),
    );
    await tester.pump();
    expect(find.text('SAVE NAME'), findsOneWidget);

    await tester.pumpWidget(
      MaterialApp(
        theme: MarineButtons.theme(),
        home: const EmergencyBeaconScreen(),
      ),
    );
    await tester.pump();
    expect(find.text('STOP BEACON'), findsOneWidget);
    await tester.pumpWidget(const SizedBox.shrink());
    await tester.pump(const Duration(seconds: 1));
  });
}

class ButtonPreview extends StatelessWidget {
  const ButtonPreview({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF02050A),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ElevatedButton(onPressed: () {}, child: const Text('Create Profile')),
          const SizedBox(height: 12),
          const ElevatedButton(onPressed: null, child: Text('Saving...')),
          const SizedBox(height: 12),
          StartEndTripButton(tripActive: false, onPressed: () {}),
          const SizedBox(height: 12),
          StartEndTripButton(tripActive: true, onPressed: () {}),
          const SizedBox(height: 12),
          OutlinedButton(onPressed: () {}, child: const Text('Extend 30m')),
          const SizedBox(height: 12),
          OutlinedButton(
            onPressed: () {},
            style: MarineButtons.outlineNeutral(),
            child: const Text('Change'),
          ),
          const SizedBox(height: 12),
          TextButton(onPressed: () {}, child: const Text('Cancel')),
          TextButton(
            onPressed: () {},
            style: MarineButtons.text(foreground: MarineButtons.danger),
            child: const Text('Delete'),
          ),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: () {},
            style: MarineButtons.destructive(),
            child: const Text('Acknowledge overdue'),
          ),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: () {},
            style: MarineButtons.inverse(),
            child: const Text('End Trip'),
          ),
        ],
      ),
    );
  }
}
