import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/payment_model.dart';

final _supabase = Supabase.instance.client;

final paymentsProvider =
    FutureProvider.family<List<Payment>, String>((ref, studentId) async {
  final response = await _supabase
      .from('payments')
      .select()
      .eq('student_id', studentId)
      .order('payment_date', ascending: false);

  return (response as List)
      .map((e) => Payment.fromJson(e as Map<String, dynamic>))
      .toList();
});
