import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/student_model.dart';
import '../models/payment_model.dart';

final _supabase = Supabase.instance.client;

class StudentsParams {
  final String course;
  const StudentsParams(this.course);

  @override
  bool operator ==(Object other) =>
      other is StudentsParams && other.course == course;

  @override
  int get hashCode => course.hashCode;
}

final studentsProvider =
    FutureProvider.family<List<Student>, String>((ref, course) async {
  final response = await _supabase
      .from('students')
      .select()
      .eq('course', course)
      .order('full_name');

  return (response as List)
      .map((e) => Student.fromJson(e as Map<String, dynamic>))
      .toList();
});

final overdueStudentsProvider = FutureProvider<List<Student>>((ref) async {
  final studentsResponse = await _supabase
      .from('students')
      .select()
      .eq('is_active', true)
      .order('full_name');

  final students = (studentsResponse as List)
      .map((e) => Student.fromJson(e as Map<String, dynamic>))
      .toList();

  final now = DateTime.now();
  final thirtyDaysAgo = now.subtract(const Duration(days: 30));

  final overdue = <Student>[];

  for (final student in students) {
    final paymentResponse = await _supabase
        .from('payments')
        .select()
        .eq('student_id', student.id)
        .order('payment_date', ascending: false)
        .limit(1);

    final payments = (paymentResponse as List)
        .map((e) => Payment.fromJson(e as Map<String, dynamic>))
        .toList();

    if (payments.isEmpty ||
        payments.first.paymentDate.isBefore(thirtyDaysAgo)) {
      overdue.add(student);
    }
  }

  return overdue;
});
