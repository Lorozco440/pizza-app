<?php
header('Content-Type: application/json');
require 'db.php'; // Tu archivo de conexión a la BD

// Obtener los datos enviados desde JavaScript
$data = json_decode(file_get_contents('php://input'), true);

$items = $data['items'] ?? [];
$total = $data['total'] ?? 0;

// Validar que hay datos
if (empty($items) || !isset($total)) {
    echo json_encode(['success' => false, 'message' => 'Datos del pedido inválidos.']);
    exit;
}

// Iniciar una transacción para asegurar la integridad de los datos
$conn->begin_transaction();

try {
    // 1. Insertar en la tabla 'orders'
    $stmt = $conn->prepare("INSERT INTO orders (total_price, order_date) VALUES (?, NOW())");
    $stmt->bind_param("d", $total);
    $stmt->execute();
    $order_id = $stmt->insert_id;
    $stmt->close();

    // 2. Preparar la inserción para la tabla 'order_items'
    $stmt = $conn->prepare("INSERT INTO order_items (order_id, product_id, quantity, price_per_item, customizations) VALUES (?, ?, ?, ?, ?)");

    foreach ($items as $item) {
        $productId = $item['id'];
        $quantity = $item['quantity'];
        $pricePerItem = $item['price']; // Este ya es el precio final con ingredientes
        
        // Prepara el JSON de las customizaciones
        $customizationsJSON = null; // Por defecto es NULL
        if (!empty($item['customizations'])) {
            // Si hay customizaciones, las convertimos a un string JSON
            $customizationsJSON = json_encode($item['customizations']);
        }
        
        // "s" indica que el último parámetro es un string (JSON)
        $stmt->bind_param("iiids", $order_id, $productId, $quantity, $pricePerItem, $customizationsJSON);
        $stmt->execute();
    }
    $stmt->close();

    // Si todo fue bien, confirmar la transacción
    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Pedido guardado con éxito.', 'order_id' => $order_id]);

} catch (Exception $e) {
    // Si algo falló, revertir la transacción
    $conn->rollback();
    echo json_encode(['success' => false, 'message' => 'Error al guardar el pedido: ' . $e->getMessage()]);
}

$conn->close();
?>