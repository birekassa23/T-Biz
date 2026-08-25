class StockItem {
  final String id;
  final String name;
  final double quantity;
  final String unit;
  final double lowStockThreshold;
  final DateTime updatedAt;

  const StockItem({
    required this.id,
    required this.name,
    required this.quantity,
    required this.unit,
    required this.lowStockThreshold,
    required this.updatedAt,
  });

  factory StockItem.fromJson(Map<String, dynamic> json) => StockItem(
        id: json['id'] as String,
        name: json['name'] as String,
        quantity: (json['quantity'] as num).toDouble(),
        unit: json['unit'] as String,
        lowStockThreshold: (json['low_stock_threshold'] as num).toDouble(),
        updatedAt: DateTime.parse(json['updated_at'] as String),
      );

  Map<String, dynamic> toJson() => {
        'name': name,
        'quantity': quantity,
        'unit': unit,
        'low_stock_threshold': lowStockThreshold,
        'updated_at': DateTime.now().toIso8601String(),
      };

  StockItem copyWith({
    String? id,
    String? name,
    double? quantity,
    String? unit,
    double? lowStockThreshold,
    DateTime? updatedAt,
  }) =>
      StockItem(
        id: id ?? this.id,
        name: name ?? this.name,
        quantity: quantity ?? this.quantity,
        unit: unit ?? this.unit,
        lowStockThreshold: lowStockThreshold ?? this.lowStockThreshold,
        updatedAt: updatedAt ?? this.updatedAt,
      );

  bool get isLowStock => quantity <= lowStockThreshold;
}
