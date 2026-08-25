class Payment {
  final String id;
  final String studentId;
  final double amount;
  final DateTime paymentDate;
  final String monthPaidFor;
  final String? notes;

  const Payment({
    required this.id,
    required this.studentId,
    required this.amount,
    required this.paymentDate,
    required this.monthPaidFor,
    this.notes,
  });

  factory Payment.fromJson(Map<String, dynamic> json) => Payment(
        id: json['id'] as String,
        studentId: json['student_id'] as String,
        amount: (json['amount'] as num).toDouble(),
        paymentDate: DateTime.parse(json['payment_date'] as String),
        monthPaidFor: json['month_paid_for'] as String,
        notes: json['notes'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'student_id': studentId,
        'amount': amount,
        'payment_date': paymentDate.toIso8601String().split('T').first,
        'month_paid_for': monthPaidFor,
        'notes': notes,
      };
}
