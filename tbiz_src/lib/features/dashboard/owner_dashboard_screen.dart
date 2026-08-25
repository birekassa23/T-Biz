import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../core/providers/income_provider.dart';
import '../../core/providers/stock_provider.dart';
import '../../core/providers/students_provider.dart';
import '../../l10n/l10n.dart';
import '../../shared/widgets/module_card.dart';
import '../../shared/widgets/stat_card.dart';

class OwnerDashboardScreen extends ConsumerWidget {
  const OwnerDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final overdueAsync = ref.watch(overdueStudentsProvider);
    final incomeAsync = ref.watch(todaysTotalIncomeProvider);
    final lowStockAsync = ref.watch(lowStockCountProvider);

    return Scaffold(
      appBar: AppBar(
        title: Text(l.dashboard),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: l.logout,
            onPressed: () async {
              await Supabase.instance.client.auth.signOut();
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(overdueStudentsProvider);
          ref.invalidate(todaysTotalIncomeProvider);
          ref.invalidate(lowStockCountProvider);
        },
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 16),
              // Stats row
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  children: [
                    Expanded(
                      child: StatCard(
                        icon: Icons.warning_amber_rounded,
                        label: l.overdueStudents,
                        value: overdueAsync.when(
                          data: (list) => list.length.toString(),
                          loading: () => '...',
                          error: (_, __) => '!',
                        ),
                        color: Colors.redAccent,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: StatCard(
                        icon: Icons.attach_money,
                        label: '${l.today} ${l.dailyIncome}',
                        value: incomeAsync.when(
                          data: (v) => 'ETB ${v.toStringAsFixed(0)}',
                          loading: () => '...',
                          error: (_, __) => '!',
                        ),
                        color: Colors.green,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: StatCard(
                        icon: Icons.inventory_2_outlined,
                        label: l.lowStock,
                        value: lowStockAsync.when(
                          data: (c) => c.toString(),
                          loading: () => '...',
                          error: (_, __) => '!',
                        ),
                        color: Colors.orange,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Text(
                  'Modules',
                  style: Theme.of(context)
                      .textTheme
                      .titleMedium
                      ?.copyWith(fontWeight: FontWeight.bold, color: Colors.black54),
                ),
              ),
              const SizedBox(height: 8),
              ModuleCard(
                icon: Icons.computer,
                title: l.computerSchool,
                subtitle: l.students,
                color: const Color(0xFF006B6B),
                onTap: () => context.go('/school/computer/students'),
              ),
              ModuleCard(
                icon: Icons.music_note,
                title: l.musicSchool,
                subtitle: '${l.keyboard} · ${l.guitar} · ${l.kirar}',
                color: const Color(0xFF6B00AC),
                onTap: () => context.go('/school/music/students'),
              ),
              ModuleCard(
                icon: Icons.spa,
                title: l.beautySalon,
                subtitle: '${l.employees} · ${l.stock} · ${l.dailyIncome}',
                color: const Color(0xFFAD1457),
                onTap: () => context.go('/salon/employees'),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}
