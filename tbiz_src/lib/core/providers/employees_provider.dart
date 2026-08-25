import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/employee_model.dart';

final _supabase = Supabase.instance.client;

final employeesProvider = FutureProvider<List<Employee>>((ref) async {
  final response = await _supabase
      .from('employees')
      .select()
      .eq('is_active', true)
      .order('full_name');

  return (response as List)
      .map((e) => Employee.fromJson(e as Map<String, dynamic>))
      .toList();
});
