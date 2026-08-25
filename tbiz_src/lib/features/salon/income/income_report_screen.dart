import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/providers/employees_provider.dart';
import '../../../core/providers/income_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_loading.dart';

class IncomeReportScreen extends ConsumerStatefulWidget {
  const IncomeReportScreen({super.key});

  @override
  ConsumerState<IncomeReportScreen> createState() => _IncomeReportScreenState();
}

class _IncomeReportScreenState extends ConsumerState<IncomeReportScreen> {
  DateTime _selectedMonth = DateTime.now();

  void _prevMonth() {
    setState(() {
      _selectedMonth = DateTime(
          _selectedMonth.year, _selectedMonth.month - 1);
    });
  }

  void _nextMonth() {
    final now = DateTime.now();
    if (_selectedMonth.year == now.year &&
        _selectedMonth.month == now.month) return;
    setState(() {
      _selectedMonth = DateTime(
          _selectedMonth.year, _selectedMonth.month + 1);
    });
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final employeesAsync = ref.watch(employeesProvider);

    return Scaffold(
      appBar: AppBar(title: Text(l.incomeReport)),
      body: Column(
        children: [
          // Month selector
          Container(
            color: Colors.white,
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                IconButton(
                  icon: const Icon(Icons.chevron_left),
                  onPressed: _prevMonth,
                ),
                Text(
                  '${_selectedMonth.year}-${_selectedMonth.month.toString().padLeft(2, '0')}',
                  style: const TextStyle(
                      fontSize: 18, fontWeight: FontWeight.bold),
                ),
                IconButton(
                  icon: const Icon(Icons.chevron_right),
                  onPressed: _nextMonth,
                ),
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: employeesAsync.when(
              loading: () => const AppLoading(),
              error: (e, _) => Center(child: Text(e.toString())),
              data: (employees) {
                return _EmployeeIncomeList(
                  employees: employees
                      .map((e) => e.id)
                      .toList(),
                  employeeNames: {for (final e in employees) e.id: e.fullName},
                  selectedMonth: _selectedMonth,
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _EmployeeIncomeList extends ConsumerWidget {
  final List<String> employees;
  final Map<String, String> employeeNames;
  final DateTime selectedMonth;

  const _EmployeeIncomeList({
    required this.employees,
    required this.employeeNames,
    required this.selectedMonth,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    double grandTotal = 0;
    final widgets = <Widget>[];

    for (final empId in employees) {
      final incomeAsync = ref.watch(dailyIncomeProvider(empId));
      incomeAsync.whenData((list) {
        final monthEntries = list.where((i) =>
            i.date.year == selectedMonth.year &&
            i.date.month == selectedMonth.month).toList();
        final total =
            monthEntries.fold(0.0, (s, i) => s + i.amount);
        grandTotal += total;

        widgets.add(_EmployeeIncomeTile(
          name: employeeNames[empId] ?? 'Employee',
          total: total,
          entries: monthEntries,
        ));
      });
    }

    return Column(
      children: [
        Expanded(
          child: ListView(children: [
            ...employees.map((empId) {
              final incomeAsync = ref.watch(dailyIncomeProvider(empId));
              return incomeAsync.when(
                loading: () => const LinearProgressIndicator(),
                error: (e, _) => ListTile(title: Text(e.toString())),
                data: (list) {
                  final monthEntries = list
                      .where((i) =>
                          i.date.year == selectedMonth.year &&
                          i.date.month == selectedMonth.month)
                      .toList();
                  final total =
                      monthEntries.fold(0.0, (s, i) => s + i.amount);
                  return _EmployeeIncomeTile(
                    name: employeeNames[empId] ?? 'Employee',
                    total: total,
                    entries: monthEntries,
                  );
                },
              );
            }),
          ]),
        ),
        // Grand total sticky bar
        Container(
          width: double.infinity,
          color: const Color(0xFF006B6B),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Grand Total',
                style: TextStyle(
                    color: Colors.white,
                    fontSize: 16,
                    fontWeight: FontWeight.bold),
              ),
              Consumer(builder: (context, ref, _) {
                double total = 0;
                for (final empId in employees) {
                  final async = ref.watch(dailyIncomeProvider(empId));
                  async.whenData((list) {
                    total += list
                        .where((i) =>
                            i.date.year == selectedMonth.year &&
                            i.date.month == selectedMonth.month)
                        .fold(0.0, (s, i) => s + i.amount);
                  });
                }
                return Text(
                  'ETB ${total.toStringAsFixed(0)}',
                  style: const TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold),
                );
              }),
            ],
          ),
        ),
      ],
    );
  }
}

class _EmployeeIncomeTile extends StatefulWidget {
  final String name;
  final double total;
  final List entries;

  const _EmployeeIncomeTile({
    required this.name,
    required this.total,
    required this.entries,
  });

  @override
  State<_EmployeeIncomeTile> createState() => _EmployeeIncomeTileState();
}

class _EmployeeIncomeTileState extends State<_EmployeeIncomeTile> {
  bool _expanded = false;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Column(
        children: [
          ListTile(
            leading: CircleAvatar(
              backgroundColor: const Color(0xFFAD1457).withOpacity(0.15),
              child: Text(
                widget.name.isNotEmpty ? widget.name[0].toUpperCase() : '?',
                style: const TextStyle(
                    color: Color(0xFFAD1457), fontWeight: FontWeight.bold),
              ),
            ),
            title: Text(widget.name,
                style: const TextStyle(fontWeight: FontWeight.bold)),
            subtitle: Text('${widget.entries.length} entries'),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'ETB ${widget.total.toStringAsFixed(0)}',
                  style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF006B6B),
                      fontSize: 15),
                ),
                IconButton(
                  icon: Icon(_expanded
                      ? Icons.expand_less
                      : Icons.expand_more),
                  onPressed: () =>
                      setState(() => _expanded = !_expanded),
                ),
              ],
            ),
          ),
          if (_expanded && widget.entries.isNotEmpty)
            ...widget.entries.map((i) => ListTile(
                  dense: true,
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 32),
                  leading: const Icon(Icons.circle, size: 8,
                      color: Color(0xFFAD1457)),
                  title: Text(
                    '${i.date.year}-${i.date.month.toString().padLeft(2, '0')}-${i.date.day.toString().padLeft(2, '0')}',
                  ),
                  trailing: Text(
                    'ETB ${i.amount.toStringAsFixed(0)}',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  subtitle: i.notes != null ? Text(i.notes) : null,
                )),
        ],
      ),
    );
  }
}
