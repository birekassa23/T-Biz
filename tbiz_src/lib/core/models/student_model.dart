class Student {
  final String id;
  final String fullName;
  final String? phone;
  final String course;
  final double monthlyFee;
  final DateTime enrolledDate;
  final bool isActive;
  final String? notes;

  const Student({
    required this.id,
    required this.fullName,
    this.phone,
    required this.course,
    required this.monthlyFee,
    required this.enrolledDate,
    required this.isActive,
    this.notes,
  });

  factory Student.fromJson(Map<String, dynamic> json) => Student(
        id: json['id'] as String,
        fullName: json['full_name'] as String,
        phone: json['phone'] as String?,
        course: json['course'] as String,
        monthlyFee: (json['monthly_fee'] as num).toDouble(),
        enrolledDate: DateTime.parse(json['enrolled_date'] as String),
        isActive: json['is_active'] as bool,
        notes: json['notes'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'full_name': fullName,
        'phone': phone,
        'course': course,
        'monthly_fee': monthlyFee,
        'enrolled_date': enrolledDate.toIso8601String().split('T').first,
        'is_active': isActive,
        'notes': notes,
      };

  Student copyWith({
    String? id,
    String? fullName,
    String? phone,
    String? course,
    double? monthlyFee,
    DateTime? enrolledDate,
    bool? isActive,
    String? notes,
  }) =>
      Student(
        id: id ?? this.id,
        fullName: fullName ?? this.fullName,
        phone: phone ?? this.phone,
        course: course ?? this.course,
        monthlyFee: monthlyFee ?? this.monthlyFee,
        enrolledDate: enrolledDate ?? this.enrolledDate,
        isActive: isActive ?? this.isActive,
        notes: notes ?? this.notes,
      );

  String get courseLabel {
    switch (course) {
      case 'computer':
        return 'Computer';
      case 'keyboard':
        return 'Keyboard';
      case 'guitar':
        return 'Guitar';
      case 'kirar':
        return 'Kirar';
      default:
        return course;
    }
  }
}
