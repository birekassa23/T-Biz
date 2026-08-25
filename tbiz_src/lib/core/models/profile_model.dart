class Profile {
  final String id;
  final String fullName;
  final String role;
  final String? employeeId;

  const Profile({
    required this.id,
    required this.fullName,
    required this.role,
    this.employeeId,
  });

  factory Profile.fromJson(Map<String, dynamic> json) => Profile(
        id: json['id'] as String,
        fullName: json['full_name'] as String,
        role: json['role'] as String,
        employeeId: json['employee_id'] as String?,
      );

  bool get isOwner => role == 'owner';
  bool get isSalonEmployee => role == 'salon_employee';
}
