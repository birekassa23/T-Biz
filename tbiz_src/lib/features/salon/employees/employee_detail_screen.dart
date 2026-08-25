import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/models/employee_model.dart';
import '../../../core/providers/income_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_loading.dart';

class EmployeeDetailScreen extends ConsumerWidget {
  final String employeeId;
  final Employee? employee;

  const EmployeeDetailScreen({
    super.key,
    required this.employeeId,
    this.employee,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final incomeAsync = ref.watch(dailyIncomeProvider(employeeId));

    return Scaffold(
      appBar: AppBar(title: Text(employee?.fullName ?? l.employees)),
      body: incomeAsync.when(
        loading: () => const AppLoading(),
        error: (e, _) => Center(child: Text(e.toString())),
        data: (incomeList) {
          final now = DateTime.now();
          final monthTotal = incomeList
              .where((i) => i.date.year == now.year && i.date.month == now.month)
              .fold(0.0, (sum, i) => sum + i.amount);

          return SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Info card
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
                                  const Color(0xFFAD1457).withOpacity(0.15),
                              child: Text(
                                employee?.fullName.isNotEmpty == true
                                    ? employee!.fullName[0].toUpperCase()
                                    : '?',
                                style: const TextStyle(
                                  fontSize: 22,
                                  color: Color(0xFFAD1457),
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
                                    employee?.fullName ?? '',
                                    style: const TextStyle(
                                        fontSize: 18,
                                        fontWeight: FontWeight.bold),
                                  ),
                                  Text(
                                    employee?.phone ?? '-',
                                    style: const TextStyle(color: Colors.grey),
                                  ),
                                ],
                              ),
                            ),
                            Switch(
                              value: employee?.isActive ?? true,
                              activeColor: const Color(0xFFAD1457),
                              onChanged: (v) async {
                                await Supabase.instance.client
                                    .from('employees')
                                    .update({'is_active': v})
                                    .eq('id', employeeId);
                                ref.invalidate(dailyIncomeProvider(employeeId));
                              },
                            ),
                          ],
                        ),
                        const Divider(height: 20),
                        Row(
                          children: [
                            const Icon(Icons.calendar_today,
                                size: 16, color: Colors.grey),
                            const SizedBox(width: 6),
                            Text(
                              '${l.hireDate}: ${employee?.hireDate.year}-${employee?.hireDate.month.toString().padLeft(2, '0')}',
                              style: const TextStyle(color: Colors.grey),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                // This month total
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.green.shade50,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: Colors.green.shade200),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.attach_money, color: Colors.green),
                      const SizedBox(width: 8),
                      Text(
                        'This Month: ETB ${monthTotal.toStringAsFixed(0)}',
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: Colors.green,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  l.dailyIncome,
                  style: Theme.of(context)
                      .textTheme
                      .titleMedium
                      ?.copyWith(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                if (incomeList.isEmpty)
                  const Center(child: Text('No income records yet'))
                else
                  ...incomeList.map((income) => Card(
                        margin: const EdgeInsets.symmetric(vertical: 4),
                        child: ListTile(
                          leading: const CircleAvatar(
                            backgroundColor: Color(0xFFAD1457),
                            child: Icon(Icons.attach_money,
                                color: Colors.white, size: 18),
                          ),
                          title: Text(
                            'ETB ${income.amount.toStringAsFixed(0)}',
                            style: const TextStyle(fontWeight: FontWeight.bold),
                          ),
                          subtitle: Text(
                            '${income.date.year}-'
                            '${income.date.month.toString().padLeft(2, '0')}-'
                            '${income.date.day.toString().padLeft(2, '0')}'
                            '${income.notes != null ? '  •  ${income.notes}' : ''}',
                          ),
                        ),
                      )),
              ],
            ),
          );
        },
      ),
    );
  }
}
