import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/models/student_model.dart';
import '../../../core/providers/students_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_error.dart';
import '../../../shared/widgets/app_loading.dart';
import '../../../shared/widgets/empty_state.dart';

class OverdueStudentsScreen extends ConsumerWidget {
  const OverdueStudentsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final overdueAsync = ref.watch(overdueStudentsProvider);

    return Scaffold(
      appBar: AppBar(title: Text(l.overdueStudents)),
      body: overdueAsync.when(
        loading: () => const AppLoading(),
        error: (e, _) => AppError(
          message: e.toString(),
          onRetry: () => ref.invalidate(overdueStudentsProvider),
        ),
        data: (students) {
          if (students.isEmpty) {
            return EmptyState(
              title: 'All students are up to date!',
              icon: Icons.check_circle_outline,
            );
          }
          return RefreshIndicator(
            onRefresh: () async => ref.invalidate(overdueStudentsProvider),
            child: ListView.builder(
              itemCount: students.length,
              itemBuilder: (_, i) => _OverdueCard(student: students[i]),
            ),
          );
        },
      ),
    );
  }
}

class _OverdueCard extends StatelessWidget {
  final Student student;

  const _OverdueCard({required this.student});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final daysSince =
        DateTime.now().difference(student.enrolledDate).inDays;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: const BorderSide(color: Colors.redAccent, width: 1),
      ),
      child: ListTile(
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        leading: const CircleAvatar(
          backgroundColor: Colors.redAccent,
          child: Icon(Icons.warning_amber_rounded, color: Colors.white),
        ),
        title: Text(
          student.fullName,
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(student.courseLabel),
            Text(
              '$daysSince+ days overdue',
              style: const TextStyle(
                  color: Colors.redAccent, fontWeight: FontWeight.w600),
            ),
          ],
        ),
        trailing: TextButton(
          onPressed: () =>
              context.push('/school/payments/record', extra: student),
          child: Text(l.recordPayment, style: const TextStyle(fontSize: 12)),
        ),
      ),
    );
  }
}
