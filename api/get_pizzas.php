<?php
header('Content-Type: application/json');
require 'db.php';

$sql = "SELECT id, name, price, image_url FROM products";
$result = $conn->query($sql);

$pizzas = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $pizzas[] = $row;
    }
}

echo json_encode($pizzas);

$conn->close();
?>