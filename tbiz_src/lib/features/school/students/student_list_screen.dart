import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/models/student_model.dart';
import '../../../core/providers/students_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_error.dart';
import '../../../shared/widgets/app_loading.dart';
import '../../../shared/widgets/empty_state.dart';

class StudentListScreen extends ConsumerStatefulWidget {
  final String schoolType; // 'computer' or 'music'

  const StudentListScreen({super.key, required this.schoolType});

  @override
  ConsumerState<StudentListScreen> createState() => _StudentListScreenState();
}

class _StudentListScreenState extends ConsumerState<StudentListScreen> {
  String _selectedCourse = '';
  String _search = '';
  final _searchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _selectedCourse = widget.schoolType == 'computer' ? 'computer' : '';
  }

  List<String> get _courses =>
      widget.schoolType == 'computer' ? ['computer'] : ['keyboard', 'guitar', 'kirar'];

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final course = _selectedCourse.isEmpty ? _courses.first : _selectedCourse;
    final studentsAsync = ref.watch(studentsProvider(course));

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.schoolType == 'computer' ? l.computerSchool : l.musicSchool),
        actions: [
          IconButton(
            icon: const Icon(Icons.warning_amber_rounded),
            tooltip: l.overdueStudents,
            onPressed: () => context.push('/school/${widget.schoolType}/payments/overdue'),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/school/${widget.schoolType}/students/register'),
        icon: const Icon(Icons.person_add),
        label: Text(l.registerStudent),
        backgroundColor: const Color(0xFF006B6B),
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          // Search bar
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
            child: TextField(
              controller: _searchCtrl,
              decoration: InputDecoration(
                hintText: l.search,
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _search.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear),
                        onPressed: () {
                          _searchCtrl.clear();
                          setState(() => _search = '');
                        },
                      )
                    : null,
              ),
              onChanged: (v) => setState(() => _search = v.toLowerCase()),
            ),
          ),
          // Course filter chips (music only)
          if (widget.schoolType == 'music')
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Row(
                children: _courses.map((c) {
                  final selected = _selectedCourse == c ||
                      (_selectedCourse.isEmpty && c == _courses.first);
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text(_courseLabel(c, l)),
                      selected: selected,
                      selectedColor: const Color(0xFF6B00AC).withOpacity(0.18),
                      checkmarkColor: const Color(0xFF6B00AC),
                      onSelected: (_) => setState(() => _selectedCourse = c),
                    ),
                  );
                }).toList(),
              ),
            ),
          Expanded(
            child: studentsAsync.when(
              loading: () => const AppLoading(),
              error: (e, _) => AppError(
                message: e.toString(),
                onRetry: () => ref.invalidate(studentsProvider(course)),
              ),
              data: (students) {
                final filtered = _search.isEmpty
                    ? students
                    : students
                        .where((s) => s.fullName.toLowerCase().contains(_search))
                        .toList();
                if (filtered.isEmpty) {
                  return EmptyState(
                    title: l.noData,
                    icon: Icons.school_outlined,
                  );
                }
                return RefreshIndicator(
                  onRefresh: () async => ref.invalidate(studentsProvider(course)),
                  child: ListView.builder(
                    padding: const EdgeInsets.only(bottom: 90),
                    itemCount: filtered.length,
                    itemBuilder: (_, i) => _StudentCard(
                      student: filtered[i],
                      type: widget.schoolType,
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  String _courseLabel(String course, dynamic l) {
    switch (course) {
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
}

class _StudentCard extends StatelessWidget {
  final Student student;
  final String type;

  const _StudentCard({required this.student, required this.type});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: CircleAvatar(
          backgroundColor: const Color(0xFF006B6B).withOpacity(0.15),
          child: Text(
            student.fullName.isNotEmpty ? student.fullName[0].toUpperCase() : '?',
            style: const TextStyle(
              color: Color(0xFF006B6B),
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        title: Text(
          student.fullName,
          style: const TextStyle(fontWeight: FontWeight.w600),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (student.phone != null) Text(student.phone!),
            Text(
              'ETB ${student.monthlyFee.toStringAsFixed(0)}/mo • '
              'Since ${student.enrolledDate.year}-${student.enrolledDate.month.toString().padLeft(2, '0')}',
              style: const TextStyle(fontSize: 12),
            ),
          ],
        ),
        trailing: Chip(
          label: Text(
            student.isActive ? 'Active' : 'Inactive',
            style: TextStyle(
              color: student.isActive ? Colors.green.shade700 : Colors.grey,
              fontSize: 11,
            ),
          ),
          backgroundColor:
              student.isActive ? Colors.green.shade50 : Colors.grey.shade100,
          padding: EdgeInsets.zero,
        ),
        onTap: () =>
            context.push('/school/$type/students/${student.id}', extra: student),
      ),
    );
  }
}
