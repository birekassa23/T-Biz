import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../l10n/l10n.dart';

class RegisterStudentScreen extends ConsumerStatefulWidget {
  final String schoolType;

  const RegisterStudentScreen({super.key, required this.schoolType});

  @override
  ConsumerState<RegisterStudentScreen> createState() =>
      _RegisterStudentScreenState();
}

class _RegisterStudentScreenState extends ConsumerState<RegisterStudentScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _feeCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  String _course = '';
  DateTime _enrolledDate = DateTime.now();
  bool _loading = false;

  List<String> get _courses =>
      widget.schoolType == 'computer' ? ['computer'] : ['keyboard', 'guitar', 'kirar'];

  @override
  void initState() {
    super.initState();
    _course = _courses.first;
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _feeCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  String _courseLabel(String c, dynamic l) {
    switch (c) {
      case 'keyboard':
        return l.keyboard;
      case 'guitar':
        return l.guitar;
      case 'kirar':
        return l.kirar;
      default:
        return l.computer;
    }
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await Supabase.instance.client.from('students').insert({
        'full_name': _nameCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim().isEmpty ? null : _phoneCtrl.text.trim(),
        'course': _course,
        'monthly_fee': double.tryParse(_feeCtrl.text) ?? 0,
        'enrolled_date':
            _enrolledDate.toIso8601String().split('T').first,
        'notes': _notesCtrl.text.trim().isEmpty ? null : _notesCtrl.text.trim(),
        'is_active': true,
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Student registered successfully!'),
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
      appBar: AppBar(title: Text(l.registerStudent)),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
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
              DropdownButtonFormField<String>(
                value: _course,
                decoration: InputDecoration(
                  labelText: l.course,
                  prefixIcon: const Icon(Icons.book_outlined),
                ),
                items: _courses
                    .map((c) => DropdownMenuItem(
                          value: c,
                          child: Text(_courseLabel(c, l)),
                        ))
                    .toList(),
                onChanged: (v) => setState(() => _course = v!),
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _feeCtrl,
                decoration: InputDecoration(
                  labelText: l.monthlyFee,
                  prefixIcon: const Icon(Icons.attach_money),
                  prefixText: 'ETB ',
                ),
                keyboardType: TextInputType.number,
                validator: (v) =>
                    v == null || v.isEmpty ? '${l.monthlyFee} required' : null,
              ),
              const SizedBox(height: 14),
              // Enrolled Date picker
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: const Icon(Icons.calendar_today,
                    color: Color(0xFF006B6B)),
                title: Text(l.enrolledDate),
                subtitle: Text(
                  '${_enrolledDate.year}-'
                  '${_enrolledDate.month.toString().padLeft(2, '0')}-'
                  '${_enrolledDate.day.toString().padLeft(2, '0')}',
                ),
                onTap: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _enrolledDate,
                    firstDate: DateTime(2020),
                    lastDate: DateTime.now(),
                  );
                  if (picked != null) setState(() => _enrolledDate = picked);
                },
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
