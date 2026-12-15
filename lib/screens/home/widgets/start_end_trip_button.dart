import 'package:flutter/material.dart';

import '../../../theme/marine_buttons.dart';

class StartEndTripButton extends StatelessWidget {
  final bool tripActive;
  final VoidCallback onPressed;

  const StartEndTripButton({
    super.key,
    required this.tripActive,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    final IconData icon = tripActive ? Icons.stop_rounded : Icons.play_arrow_rounded;
    final String text = tripActive ? "End trip" : "Start trip";

    return SizedBox(
      width: double.infinity,
      child: ElevatedButton.icon(
        icon: Icon(icon, size: 20),
        label: Text(text),
        onPressed: onPressed,
        style: tripActive ? MarineButtons.destructive() : MarineButtons.primary(),
      ),
    );
  }
}
