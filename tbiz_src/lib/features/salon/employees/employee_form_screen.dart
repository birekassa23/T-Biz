import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/models/employee_model.dart';
import '../../../l10n/l10n.dart';

class EmployeeFormScreen extends StatefulWidget {
  final Employee? employee;

  const EmployeeFormScreen({super.key, this.employee});

  @override
  State<EmployeeFormScreen> createState() => _EmployeeFormScreenState();
}

class _EmployeeFormScreenState extends State<EmployeeFormScreen> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _nameCtrl;
  late final TextEditingController _phoneCtrl;
  DateTime _hireDate = DateTime.now();
  bool _loading = false;

  bool get _isEditing => widget.employee != null;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.employee?.fullName ?? '');
    _phoneCtrl = TextEditingController(text: widget.employee?.phone ?? '');
    if (widget.employee != null) _hireDate = widget.employee!.hireDate;
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      final data = {
        'full_name': _nameCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim().isEmpty ? null : _phoneCtrl.text.trim(),
        'hire_date': _hireDate.toIso8601String().split('T').first,
        'is_active': true,
      };

      if (_isEditing) {
        await Supabase.instance.client
            .from('employees')
            .update(data)
            .eq('id', widget.employee!.id);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Employee updated!'),
              backgroundColor: Colors.green,
            ),
          );
          Navigator.pop(context, true);
        }
      } else {
        final res = await Supabase.instance.client
            .from('employees')
            .insert(data)
            .select()
            .single();

        if (mounted) {
          await showDialog(
            context: context,
            builder: (_) => AlertDialog(
              title: const Text('Employee Added'),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Employee record created successfully!\n\n'
                    'To give this employee app access:\n'
                    '1. Go to your Supabase dashboard\n'
                    '2. Authentication → Users → Invite User\n'
                    '3. Enter their email\n'
                    '4. Set their role to "salon_employee" and link their employee_id in the profiles table.',
                  ),
                  const SizedBox(height: 8),
                  SelectableText(
                    'Employee ID: ${res['id']}',
                    style: const TextStyle(
                        fontFamily: 'monospace', fontSize: 12),
                  ),
                ],
              ),
              actions: [
                FilledButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('OK'),
                ),
              ],
            ),
          );
          if (mounted) Navigator.pop(context, true);
        }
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
      appBar: AppBar(
        title: Text(_isEditing ? l.edit : l.addEmployee),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              TextFormField(
                controller: _nameCtrl,
                decoration: InputDecoration(
                  labelText: l.fullName,
                  prefixIcon: const Icon(Icons.person_outline),
                ),
                validator: (v) =>
                    v == null || v.isEmpty ? '${l.fullName} required' : null,
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _phoneCtrl,
                decoration: InputDecoration(
                  labelText: l.phone,
                  prefixIcon: const Icon(Icons.phone_outlined),
                ),
                keyboardType: TextInputType.phone,
              ),
              const SizedBox(height: 14),
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: const Icon(Icons.calendar_today,
                    color: Color(0xFFAD1457)),
                title: Text(l.hireDate),
                subtitle: Text(
                  '${_hireDate.year}-'
                  '${_hireDate.month.toString().padLeft(2, '0')}-'
                  '${_hireDate.day.toString().padLeft(2, '0')}',
                ),
                onTap: () async {
                  final p = await showDatePicker(
                    context: context,
                    initialDate: _hireDate,
                    firstDate: DateTime(2020),
                    lastDate: DateTime.now(),
                  );
                  if (p != null) setState(() => _hireDate = p);
                },
              ),
              const SizedBox(height: 24),
              FilledButton(
                onPressed: _loading ? null : _save,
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
      ),
    );
  }
}
