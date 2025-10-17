<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

include 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sql = "SELECT id, title, description, created_at, 
            CONCAT('data:image/jpeg;base64,', TO_BASE64(image)) as image 
            FROM highlights ORDER BY created_at DESC";
    $result = $conn->query($sql);
    $highlights = [];
    
    while($row = $result->fetch_assoc()) {
        $highlights[] = $row;
    }
    
    echo json_encode($highlights);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $title = $data['title'];
    $description = $data['description'];
    $articleText = $data['articleText'];
    $imageBinary = base64_decode(str_replace('data:image/jpeg;base64,', '', $data['image']));
    
    $sql = "INSERT INTO highlights (image, title, description, article_text) VALUES (?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssss", $imageBinary, $title, $description, $articleText);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => $conn->error]);
    }
}
?>