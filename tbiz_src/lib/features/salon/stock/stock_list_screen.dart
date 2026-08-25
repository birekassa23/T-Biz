import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/stock_provider.dart';
import '../../../l10n/l10n.dart';
import '../../../shared/widgets/app_error.dart';
import '../../../shared/widgets/app_loading.dart';
import '../../../shared/widgets/empty_state.dart';

class StockListScreen extends ConsumerWidget {
  const StockListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final stockAsync = ref.watch(stockItemsProvider);
    final profileAsync = ref.watch(profileProvider);
    final isOwner =
        profileAsync.whenOrNull(data: (p) => p?.isOwner ?? false) ?? false;

    return Scaffold(
      appBar: AppBar(title: Text(l.stock)),
      floatingActionButton: isOwner
          ? FloatingActionButton.extended(
              onPressed: () => context.push('/salon/stock/add'),
              icon: const Icon(Icons.add),
              label: Text(l.addStock),
              backgroundColor: const Color(0xFF6B00AC),
              foregroundColor: Colors.white,
            )
          : null,
      body: stockAsync.when(
        loading: () => const AppLoading(),
        error: (e, _) => AppError(
          message: e.toString(),
          onRetry: () => ref.invalidate(stockItemsProvider),
        ),
        data: (items) {
          if (items.isEmpty) {
            return EmptyState(
              title: l.noData,
              icon: Icons.inventory_2_outlined,
            );
          }
          return RefreshIndicator(
            onRefresh: () async => ref.invalidate(stockItemsProvider),
            child: ListView.builder(
              padding: const EdgeInsets.only(bottom: 90),
              itemCount: items.length,
              itemBuilder: (_, i) {
                final item = items[i];
                return Dismissible(
                  key: Key(item.id),
                  direction: isOwner
                      ? DismissDirection.endToStart
                      : DismissDirection.none,
                  background: Container(
                    alignment: Alignment.centerRight,
                    padding: const EdgeInsets.only(right: 20),
                    color: Colors.redAccent,
                    child: const Icon(Icons.delete, color: Colors.white),
                  ),
                  confirmDismiss: (_) async {
                    return await showDialog<bool>(
                      context: context,
                      builder: (_) => AlertDialog(
                        title: const Text('Delete Stock Item'),
                        content:
                            Text('Delete "${item.name}"?'),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(context, false),
                            child: Text(l.cancel),
                          ),
                          FilledButton(
                            onPressed: () => Navigator.pop(context, true),
                            style: FilledButton.styleFrom(
                                backgroundColor: Colors.red),
                            child: Text(l.delete),
                          ),
                        ],
                      ),
                    );
                  },
                  onDismissed: (_) async {
                    await Supabase.instance.client
                        .from('stock_items')
                        .delete()
                        .eq('id', item.id);
                    ref.invalidate(stockItemsProvider);
                  },
                  child: Card(
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                      side: item.isLowStock
                          ? const BorderSide(
                              color: Colors.orange, width: 1.5)
                          : BorderSide.none,
                    ),
                    child: ListTile(
                      contentPadding: const EdgeInsets.symmetric(
                          horizontal: 16, vertical: 8),
                      leading: CircleAvatar(
                        backgroundColor: item.isLowStock
                            ? Colors.orange.withOpacity(0.15)
                            : const Color(0xFF6B00AC).withOpacity(0.10),
                        child: Icon(
                          Icons.inventory_2_outlined,
                          color: item.isLowStock
                              ? Colors.orange
                              : const Color(0xFF6B00AC),
                        ),
                      ),
                      title: Text(
                        item.name,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      subtitle: Text(
                        '${item.quantity} ${item.unit}  •  '
                        'Min: ${item.lowStockThreshold} ${item.unit}',
                      ),
                      trailing: item.isLowStock
                          ? Chip(
                              label: Text(
                                l.lowStock,
                                style: const TextStyle(
                                    color: Colors.orange,
                                    fontSize: 11),
                              ),
                              backgroundColor: Colors.orange.shade50,
                              padding: EdgeInsets.zero,
                            )
                          : null,
                      onTap: isOwner
                          ? () => context.push(
                              '/salon/stock/${item.id}/edit',
                              extra: item)
                          : null,
                    ),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }
}
