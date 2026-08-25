import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/income_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_loading.dart';

class WriteDailyIncomeScreen extends ConsumerStatefulWidget {
  const WriteDailyIncomeScreen({super.key});

  @override
  ConsumerState<WriteDailyIncomeScreen> createState() =>
      _WriteDailyIncomeScreenState();
}

class _WriteDailyIncomeScreenState
    extends ConsumerState<WriteDailyIncomeScreen> {
  final _formKey = GlobalKey<FormState>();
  final _amountCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  DateTime _date = DateTime.now();
  bool _loading = false;

  @override
  void dispose() {
    _amountCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _save(String employeeId) async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await Supabase.instance.client.from('daily_income').insert({
        'employee_id': employeeId,
        'date': _date.toIso8601String().split('T').first,
        'amount': double.tryParse(_amountCtrl.text) ?? 0,
        'notes':
            _notesCtrl.text.trim().isEmpty ? null : _notesCtrl.text.trim(),
      });
      _amountCtrl.clear();
      _notesCtrl.clear();
      ref.invalidate(dailyIncomeProvider(employeeId));
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Income recorded!'),
            backgroundColor: Colors.green,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString()), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final profileAsync = ref.watch(profileProvider);

    return Scaffold(
      appBar: AppBar(title: Text(l.writeDailyIncome)),
      body: profileAsync.when(
        loading: () => const AppLoading(),
        error: (e, _) => Center(child: Text(e.toString())),
        data: (profile) {
          if (profile?.employeeId == null) {
            return const Center(
              child: Text('No employee account linked. Contact your manager.'),
            );
          }
          final employeeId = profile!.employeeId!;
          final incomeAsync = ref.watch(dailyIncomeProvider(employeeId));

          final now = DateTime.now();
          final monthTotal = incomeAsync.when(
            data: (list) => list
                .where((i) =>
                    i.date.year == now.year && i.date.month == now.month)
                .fold(0.0, (s, i) => s + i.amount),
            loading: () => 0.0,
            error: (_, __) => 0.0,
          );

          return SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Monthly total banner
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFAD1457).withOpacity(0.08),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                        color: const Color(0xFFAD1457).withOpacity(0.3)),
                  ),
                  child: Text(
                    'This Month Total: ETB ${monthTotal.toStringAsFixed(0)}',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFFAD1457),
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                Form(
                  key: _formKey,
                  child: Column(
                    children: [
                      // Date picker
                      ListTile(
                        contentPadding: EdgeInsets.zero,
                        leading: const Icon(Icons.calendar_today,
                            color: Color(0xFFAD1457)),
                        title: Text(l.today),
                        subtitle: Text(
                          '${_date.year}-'
                          '${_date.month.toString().padLeft(2, '0')}-'
                          '${_date.day.toString().padLeft(2, '0')}',
                        ),
                        onTap: () async {
                          final p = await showDatePicker(
                            context: context,
                            initialDate: _date,
                            firstDate: DateTime(2020),
                            lastDate: DateTime.now(),
                          );
                          if (p != null) setState(() => _date = p);
                        },
                      ),
                      const SizedBox(height: 14),
                      TextFormField(
                        controller: _amountCtrl,
                        decoration: InputDecoration(
                          labelText: l.amount,
                          prefixText: 'ETB ',
                          prefixIcon: const Icon(Icons.attach_money),
                        ),
                        keyboardType: TextInputType.number,
                        validator: (v) => v == null || v.isEmpty
                            ? '${l.amount} required'
                            : null,
                      ),
                      const SizedBox(height: 14),
                      TextFormField(
                        controller: _notesCtrl,
                        decoration: InputDecoration(
                          labelText: l.notes,
                          prefixIcon: const Icon(Icons.notes),
                        ),
                        maxLines: 2,
                      ),
                      const SizedBox(height: 20),
                      FilledButton(
                        onPressed: _loading ? null : () => _save(employeeId),
                        style: FilledButton.styleFrom(
                            backgroundColor: const Color(0xFFAD1457)),
                        child: _loading
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(
                                    strokeWidth: 2, color: Colors.white),
                              )
                            : Text(l.save),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 24),
                Text(
                  l.dailyIncome,
                  style: Theme.of(context)
                      .textTheme
                      .titleMedium
                      ?.copyWith(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                incomeAsync.when(
                  loading: () => const AppLoading(),
                  error: (e, _) => Text(e.toString()),
                  data: (list) {
                    final thisMonth = list
                        .where((i) =>
                            i.date.year == now.year &&
                            i.date.month == now.month)
                        .toList();
                    if (thisMonth.isEmpty) {
                      return const Center(
                          child: Text('No income this month yet'));
                    }
                    return Column(
                      children: thisMonth
                          .map((i) => Card(
                                margin:
                                    const EdgeInsets.symmetric(vertical: 4),
                                child: ListTile(
                                  leading: const Icon(Icons.attach_money,
                                      color: Color(0xFFAD1457)),
                                  title: Text(
                                    'ETB ${i.amount.toStringAsFixed(0)}',
                                    style: const TextStyle(
                                        fontWeight: FontWeight.bold),
                                  ),
                                  subtitle: Text(
                                    '${i.date.year}-${i.date.month.toString().padLeft(2, '0')}-${i.date.day.toString().padLeft(2, '0')}'
                                    '${i.notes != null ? '  •  ${i.notes}' : ''}',
                                  ),
                                ),
                              ))
                          .toList(),
                    );
                  },
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
