import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/providers/payments_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_loading.dart';

class RecordPaymentScreen extends ConsumerStatefulWidget {
  final String studentId;

  const RecordPaymentScreen({super.key, required this.studentId});

  @override
  ConsumerState<RecordPaymentScreen> createState() =>
      _RecordPaymentScreenState();
}

class _RecordPaymentScreenState extends ConsumerState<RecordPaymentScreen> {
  final _formKey = GlobalKey<FormState>();
  final _amountCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  DateTime _paymentDate = DateTime.now();
  String _monthPaidFor = '';
  bool _loading = false;
  Map<String, dynamic>? _student;

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    _monthPaidFor = '${now.year}-${now.month.toString().padLeft(2, '0')}';
    _loadStudent();
  }

  Future<void> _loadStudent() async {
    final data = await Supabase.instance.client
        .from('students')
        .select()
        .eq('id', widget.studentId)
        .maybeSingle();
    if (mounted) {
      setState(() {
        _student = data;
        _amountCtrl.text =
            (data?['monthly_fee'] as num?)?.toStringAsFixed(0) ?? '';
      });
    }
  }

  @override
  void dispose() {
    _amountCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await Supabase.instance.client.from('payments').insert({
        'student_id': widget.studentId,
        'amount': double.tryParse(_amountCtrl.text) ?? 0,
        'payment_date': _paymentDate.toIso8601String().split('T').first,
        'month_paid_for': _monthPaidFor,
        'notes': _notesCtrl.text.trim().isEmpty ? null : _notesCtrl.text.trim(),
      });
      ref.invalidate(paymentsProvider(widget.studentId));
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Payment recorded!'),
            backgroundColor: Colors.green,
          ),
        );
        Navigator.pop(context);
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

    return Scaffold(
      appBar: AppBar(title: Text(l.recordPayment)),
      body: _student == null
          ? const AppLoading()
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Card(
                      child: ListTile(
                        leading:
                            const Icon(Icons.person, color: Color(0xFF006B6B)),
                        title: Text(
                          _student!['full_name'] as String? ?? '',
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                        subtitle: Text(_student!['course'] as String? ?? ''),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _amountCtrl,
                      decoration: InputDecoration(
                        labelText: l.amount,
                        prefixText: 'ETB ',
                        prefixIcon: const Icon(Icons.attach_money),
                      ),
                      keyboardType: TextInputType.number,
                      validator: (v) =>
                          v == null || v.isEmpty ? '${l.amount} required' : null,
                    ),
                    const SizedBox(height: 14),
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: const Icon(Icons.calendar_today,
                          color: Color(0xFF006B6B)),
                      title: Text(l.paymentDate),
                      subtitle: Text(
                        '${_paymentDate.year}-'
                        '${_paymentDate.month.toString().padLeft(2, '0')}-'
                        '${_paymentDate.day.toString().padLeft(2, '0')}',
                      ),
                      onTap: () async {
                        final p = await showDatePicker(
                          context: context,
                          initialDate: _paymentDate,
                          firstDate: DateTime(2020),
                          lastDate: DateTime.now().add(const Duration(days: 1)),
                        );
                        if (p != null) setState(() => _paymentDate = p);
                      },
                    ),
                    const SizedBox(height: 14),
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: const Icon(Icons.date_range,
                          color: Color(0xFF006B6B)),
                      title: Text(l.monthPaidFor),
                      subtitle: Text(_monthPaidFor),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          IconButton(
                            icon: const Icon(Icons.chevron_left),
                            onPressed: () {
                              final parts = _monthPaidFor.split('-');
                              var y = int.parse(parts[0]);
                              var m = int.parse(parts[1]) - 1;
                              if (m < 1) {
                                m = 12;
                                y--;
                              }
                              setState(() => _monthPaidFor =
                                  '$y-${m.toString().padLeft(2, '0')}');
                            },
                          ),
                          IconButton(
                            icon: const Icon(Icons.chevron_right),
                            onPressed: () {
                              final parts = _monthPaidFor.split('-');
                              var y = int.parse(parts[0]);
                              var m = int.parse(parts[1]) + 1;
                              if (m > 12) {
                                m = 1;
                                y++;
                              }
                              setState(() => _monthPaidFor =
                                  '$y-${m.toString().padLeft(2, '0')}');
                            },
                          ),
                        ],
                      ),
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
                    const SizedBox(height: 24),
                    FilledButton(
                      onPressed: _loading ? null : _save,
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
            ),
    );
  }
}
