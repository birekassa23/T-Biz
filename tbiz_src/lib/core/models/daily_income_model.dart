class DailyIncome {
  final String id;
  final String employeeId;
  final DateTime date;
  final double amount;
  final String? notes;

  const DailyIncome({
    required this.id,
    required this.employeeId,
    required this.date,
    required this.amount,
    this.notes,
  });

  factory DailyIncome.fromJson(Map<String, dynamic> json) => DailyIncome(
        id: json['id'] as String,
        employeeId: json['employee_id'] as String,
        date: DateTime.parse(json['date'] as String),
        amount: (json['amount'] as num).toDouble(),
        notes: json['notes'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'employee_id': employeeId,
        'date': date.toIso8601String().split('T').first,
        'amount': amount,
        'notes': notes,
      };
}
