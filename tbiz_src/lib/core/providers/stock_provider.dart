import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/stock_item_model.dart';

final _supabase = Supabase.instance.client;

final stockItemsProvider = FutureProvider<List<StockItem>>((ref) async {
  final response = await _supabase
      .from('stock_items')
      .select()
      .order('name');

  return (response as List)
      .map((e) => StockItem.fromJson(e as Map<String, dynamic>))
      .toList();
});

final lowStockCountProvider = FutureProvider<int>((ref) async {
  final items = await ref.watch(stockItemsProvider.future);
  return items.where((item) => item.isLowStock).length;
});
