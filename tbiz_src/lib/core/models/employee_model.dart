class Employee {
  final String id;
  final String fullName;
  final String? phone;
  final DateTime hireDate;
  final bool isActive;

  const Employee({
    required this.id,
    required this.fullName,
    this.phone,
    required this.hireDate,
    required this.isActive,
  });

  factory Employee.fromJson(Map<String, dynamic> json) => Employee(
        id: json['id'] as String,
        fullName: json['full_name'] as String,
        phone: json['phone'] as String?,
        hireDate: DateTime.parse(json['hire_date'] as String),
        isActive: json['is_active'] as bool,
      );

  Map<String, dynamic> toJson() => {
        'full_name': fullName,
        'phone': phone,
        'hire_date': hireDate.toIso8601String().split('T').first,
        'is_active': isActive,
      };

  Employee copyWith({
    String? id,
    String? fullName,
    String? phone,
    DateTime? hireDate,
    bool? isActive,
  }) =>
      Employee(
        id: id ?? this.id,
        fullName: fullName ?? this.fullName,
        phone: phone ?? this.phone,
        hireDate: hireDate ?? this.hireDate,
        isActive: isActive ?? this.isActive,
      );
}
