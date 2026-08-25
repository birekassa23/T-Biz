import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/models/stock_item_model.dart';
import '../../../core/providers/stock_provider.dart';
import '../../../l10n/l10n.dart';

class StockFormScreen extends ConsumerStatefulWidget {
  final StockItem? item;

  const StockFormScreen({super.key, this.item});

  @override
  ConsumerState<StockFormScreen> createState() => _StockFormScreenState();
}

class _StockFormScreenState extends ConsumerState<StockFormScreen> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _nameCtrl;
  late final TextEditingController _qtyCtrl;
  late final TextEditingController _thresholdCtrl;
  String _unit = 'pcs';
  bool _loading = false;

  final _units = ['pcs', 'bottle', 'kg', 'liter', 'box', 'g', 'ml'];
  bool get _isEditing => widget.item != null;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.item?.name ?? '');
    _qtyCtrl = TextEditingController(
        text: widget.item?.quantity.toString() ?? '');
    _thresholdCtrl = TextEditingController(
        text: widget.item?.lowStockThreshold.toString() ?? '5');
    _unit = widget.item?.unit ?? 'pcs';
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _qtyCtrl.dispose();
    _thresholdCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      final data = {
        'name': _nameCtrl.text.trim(),
        'quantity': double.tryParse(_qtyCtrl.text) ?? 0,
        'unit': _unit,
        'low_stock_threshold': double.tryParse(_thresholdCtrl.text) ?? 5,
        'updated_at': DateTime.now().toIso8601String(),
      };

      if (_isEditing) {
        await Supabase.instance.client
            .from('stock_items')
            .update(data)
            .eq('id', widget.item!.id);
      } else {
        await Supabase.instance.client.from('stock_items').insert(data);
      }

      ref.invalidate(stockItemsProvider);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(_isEditing ? 'Item updated!' : 'Item added!'),
            backgroundColor: Colors.green,
          ),
        );
        Navigator.pop(context);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString()), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;

    return Scaffold(
      appBar: AppBar(
        title: Text(_isEditing ? '${l.edit} ${l.stock}' : l.addStock),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              TextFormField(
                controller: _nameCtrl,
                decoration: InputDecoration(
                  labelText: l.stockName,
                  prefixIcon: const Icon(Icons.inventory_2_outlined),
                ),
                validator: (v) =>
                    v == null || v.isEmpty ? '${l.stockName} required' : null,
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _qtyCtrl,
                decoration: InputDecoration(
                  labelText: l.quantity,
                  prefixIcon: const Icon(Icons.numbers),
                ),
                keyboardType: TextInputType.number,
                validator: (v) =>
                    v == null || v.isEmpty ? '${l.quantity} required' : null,
              ),
              const SizedBox(height: 14),
              DropdownButtonFormField<String>(
                value: _unit,
                decoration: InputDecoration(
                  labelText: l.unit,
                  prefixIcon: const Icon(Icons.straighten),
                ),
                items: _units
                    .map((u) =>
                        DropdownMenuItem(value: u, child: Text(u)))
                    .toList(),
                onChanged: (v) => setState(() => _unit = v!),
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: _thresholdCtrl,
                decoration: InputDecoration(
                  labelText: '${l.lowStock} Threshold',
                  prefixIcon: const Icon(Icons.warning_amber_outlined),
                  helperText:
                      'Alert when quantity falls below this number',
                ),
                keyboardType: TextInputType.number,
              ),
              const SizedBox(height: 24),
              FilledButton(
                onPressed: _loading ? null : _save,
                style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF6B00AC)),
                child: _loading
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                            strokeWidth: 2, color: Colors.white),
                      )
                    : Text(l.save),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
