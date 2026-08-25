import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/models/payment_model.dart';
import '../../../core/models/student_model.dart';
import '../../../core/providers/payments_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_loading.dart';

class StudentDetailScreen extends ConsumerWidget {
  final String studentId;
  final Student? student;

  const StudentDetailScreen({
    super.key,
    required this.studentId,
    this.student,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final paymentsAsync = ref.watch(paymentsProvider(studentId));

    return Scaffold(
      appBar: AppBar(
        title: Text(student?.fullName ?? l.students),
      ),
      body: paymentsAsync.when(
        loading: () => const AppLoading(),
        error: (e, _) => Center(child: Text(e.toString())),
        data: (payments) {
          final lastPayment = payments.isNotEmpty ? payments.first : null;
          final daysSince = lastPayment != null
              ? DateTime.now().difference(lastPayment.paymentDate).inDays
              : (student != null
                  ? DateTime.now().difference(student!.enrolledDate).inDays
                  : 0);
          final isOverdue = daysSince > 30;

          return SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Info Card
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            CircleAvatar(
                              radius: 28,
                              backgroundColor:
                                  const Color(0xFF006B6B).withOpacity(0.15),
                              child: Text(
                                student?.fullName.isNotEmpty == true
                                    ? student!.fullName[0].toUpperCase()
                                    : '?',
                                style: const TextStyle(
                                  fontSize: 22,
                                  color: Color(0xFF006B6B),
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    student?.fullName ?? '',
                                    style: const TextStyle(
                                      fontSize: 18,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  Text(
                                    student?.courseLabel ?? '',
                                    style: const TextStyle(color: Colors.grey),
                                  ),
                                ],
                              ),
                            ),
                            Switch(
                              value: student?.isActive ?? true,
                              activeColor: const Color(0xFF006B6B),
                              onChanged: (v) async {
                                await Supabase.instance.client
                                    .from('students')
                                    .update({'is_active': v}).eq('id', studentId);
                                ref.invalidate(paymentsProvider(studentId));
                              },
                            ),
                          ],
                        ),
                        const Divider(height: 24),
                        _InfoRow(Icons.phone, l.phone, student?.phone ?? '-'),
                        _InfoRow(
                          Icons.attach_money,
                          l.monthlyFee,
                          'ETB ${student?.monthlyFee.toStringAsFixed(0) ?? '0'}',
                        ),
                        _InfoRow(
                          Icons.calendar_today,
                          l.enrolledDate,
                          student != null
                              ? '${student!.enrolledDate.year}-${student!.enrolledDate.month.toString().padLeft(2, '0')}'
                              : '-',
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                // Payment status banner
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(
                      horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    color: isOverdue
                        ? Colors.red.shade50
                        : Colors.green.shade50,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color: isOverdue ? Colors.redAccent : Colors.green,
                    ),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        isOverdue
                            ? Icons.warning_amber_rounded
                            : Icons.check_circle_outline,
                        color: isOverdue ? Colors.redAccent : Colors.green,
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          isOverdue
                              ? 'OVERDUE — $daysSince days since last payment'
                              : 'Payment up to date ($daysSince days ago)',
                          style: TextStyle(
                            color: isOverdue
                                ? Colors.redAccent
                                : Colors.green.shade700,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                // Action buttons
                Row(
                  children: [
                    Expanded(
                      child: FilledButton.icon(
                        onPressed: () => context.push(
                          '/school/payments/record',
                          extra: student,
                        ),
                        icon: const Icon(Icons.payments_outlined),
                        label: Text(l.recordPayment),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Text(
                  l.payments,
                  style: Theme.of(context)
                      .textTheme
                      .titleMedium
                      ?.copyWith(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                if (payments.isEmpty)
                  const Center(child: Text('No payments recorded yet'))
                else
                  ...payments.map((p) => _PaymentTile(p)),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;

  const _InfoRow(this.icon, this.label, this.value);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Icon(icon, size: 18, color: Colors.grey),
          const SizedBox(width: 8),
          Text('$label: ', style: const TextStyle(color: Colors.grey)),
          Expanded(
            child: Text(value, style: const TextStyle(fontWeight: FontWeight.w500)),
          ),
        ],
      ),
    );
  }
}

class _PaymentTile extends StatelessWidget {
  final Payment payment;

  const _PaymentTile(this.payment);

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 0),
      child: ListTile(
        leading: const CircleAvatar(
          backgroundColor: Color(0xFF006B6B),
          child: Icon(Icons.payments, color: Colors.white, size: 18),
        ),
        title: Text(
          'ETB ${payment.amount.toStringAsFixed(0)}',
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Text(
          'For: ${payment.monthPaidFor}  •  '
          'Paid: ${payment.paymentDate.year}-${payment.paymentDate.month.toString().padLeft(2, '0')}-${payment.paymentDate.day.toString().padLeft(2, '0')}',
        ),
        trailing: payment.notes != null
            ? Tooltip(message: payment.notes!, child: const Icon(Icons.note, size: 18))
            : null,
      ),
    );
  }
}
