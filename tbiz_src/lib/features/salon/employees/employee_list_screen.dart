import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/providers/employees_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_error.dart';
import '../../../shared/widgets/app_loading.dart';
import '../../../shared/widgets/empty_state.dart';

class EmployeeListScreen extends ConsumerWidget {
  const EmployeeListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final empAsync = ref.watch(employeesProvider);

    return Scaffold(
      appBar: AppBar(
        title: Text(l.employees),
        actions: [
          IconButton(
            icon: const Icon(Icons.bar_chart),
            tooltip: l.incomeReport,
            onPressed: () => context.push('/salon/income'),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/salon/employees/add'),
        icon: const Icon(Icons.person_add),
        label: Text(l.addEmployee),
        backgroundColor: const Color(0xFFAD1457),
        foregroundColor: Colors.white,
      ),
      body: empAsync.when(
        loading: () => const AppLoading(),
        error: (e, _) => AppError(
          message: e.toString(),
          onRetry: () => ref.invalidate(employeesProvider),
        ),
        data: (employees) {
          if (employees.isEmpty) {
            return EmptyState(
              title: l.noData,
              icon: Icons.people_outline,
              subtitle: 'Tap + to add an employee',
            );
          }
          return RefreshIndicator(
            onRefresh: () async => ref.invalidate(employeesProvider),
            child: ListView.builder(
              padding: const EdgeInsets.only(bottom: 90),
              itemCount: employees.length,
              itemBuilder: (_, i) {
                final emp = employees[i];
                return Card(
                  child: ListTile(
                    contentPadding:
                        const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    leading: CircleAvatar(
                      backgroundColor:
                          const Color(0xFFAD1457).withOpacity(0.15),
                      child: Text(
                        emp.fullName.isNotEmpty
                            ? emp.fullName[0].toUpperCase()
                            : '?',
                        style: const TextStyle(
                          color: Color(0xFFAD1457),
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    title: Text(
                      emp.fullName,
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                    subtitle: Text(
                      '${emp.phone ?? '-'}  •  Since ${emp.hireDate.year}-${emp.hireDate.month.toString().padLeft(2, '0')}',
                    ),
                    trailing: Chip(
                      label: Text(
                        emp.isActive ? l.active : l.inactive,
                        style: TextStyle(
                          color: emp.isActive
                              ? Colors.green.shade700
                              : Colors.grey,
                          fontSize: 11,
                        ),
                      ),
                      backgroundColor: emp.isActive
                          ? Colors.green.shade50
                          : Colors.grey.shade100,
                      padding: EdgeInsets.zero,
                    ),
                    onTap: () =>
                        context.push('/salon/employees/${emp.id}', extra: emp),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }
}
