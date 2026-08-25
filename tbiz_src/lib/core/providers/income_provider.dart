import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/daily_income_model.dart';

final _supabase = Supabase.instance.client;

final dailyIncomeProvider =
    FutureProvider.family<List<DailyIncome>, String>((ref, employeeId) async {
  final response = await _supabase
      .from('daily_income')
      .select()
      .eq('employee_id', employeeId)
      .order('date', ascending: false);

  return (response as List)
      .map((e) => DailyIncome.fromJson(e as Map<String, dynamic>))
      .toList();
});

final todaysTotalIncomeProvider = FutureProvider<double>((ref) async {
  final today = DateTime.now();
  final dateStr =
      '${today.year}-${today.month.toString().padLeft(2, '0')}-${today.day.toString().padLeft(2, '0')}';

  final response = await _supabase
      .from('daily_income')
      .select('amount')
      .eq('date', dateStr);

  final list = response as List;
  if (list.isEmpty) return 0.0;

  return list.fold<double>(
      0.0, (sum, e) => sum + ((e['amount'] as num).toDouble()));
});
