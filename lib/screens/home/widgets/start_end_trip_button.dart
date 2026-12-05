import 'package:flutter/material.dart';

/// App accent used for "Start trip" to match branding
const Color _startTripAccent = Color(0xFF2CB6FF);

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
    final Color color = tripActive ? const Color(0xFFE24B4B) : _startTripAccent;
    final IconData icon = tripActive ? Icons.stop_rounded : Icons.play_arrow_rounded;
    final String text = tripActive ? "End trip" : "Start trip";

    return SizedBox(
      width: double.infinity,
      child: ElevatedButton.icon(
        icon: Icon(icon, size: 20),
        label: Text(
          text,
          style: const TextStyle(
            fontWeight: FontWeight.w700,
            fontSize: 15,
            letterSpacing: 0.15,
          ),
        ),
        onPressed: onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: color,
          foregroundColor: Colors.white,
          elevation: 0,
          shadowColor: Colors.transparent,
          minimumSize: const Size.fromHeight(48),
          tapTargetSize: MaterialTapTargetSize.shrinkWrap,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        ),
      ),
    );
  }
}
