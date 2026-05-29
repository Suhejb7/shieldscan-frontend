# Zgjidhje për problemin e UTF-8 Encoding në Backend

## Problemi
Backend-i po kthen gabim: `"Failed to encode response: Malformed UTF-8 characters, possibly incorrectly encoded"`

Kjo ndodh kur PHP përpiqet të kthejë karaktere që nuk janë UTF-8 valid në JSON.

## Zgjidhja

Në skedarin tuaj `scan.php`, sigurohuni që:

### 1. Konvertoni të gjitha stringjet në UTF-8 para se t'i ktheni në JSON

```php
<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// ... kodi juaj ...

// Kur lexoni përmbajtjen e skedarit .msg:
$msgContent = file_get_contents($fileTmpPath);

// Konvertoni në UTF-8
$msgContent = mb_convert_encoding($msgContent, 'UTF-8', 'auto');

// Ose nëse përdorni funksion për të nxjerrë tekstin:
function extractTextFromMsg($msgContent) {
    // Konverto në UTF-8
    $text = mb_convert_encoding($msgContent, 'UTF-8', 'auto');
    
    // Pastro karakteret që nuk janë UTF-8 valid
    $text = mb_convert_encoding($text, 'UTF-8', 'UTF-8');
    
    // Ose përdorni iconv për të hequr karakteret e pavlefshme
    $text = iconv('UTF-8', 'UTF-8//IGNORE', $text);
    
    // ... pjesa tjetër e kodit ...
    
    return $text;
}

// Kur ktheni përgjigjen:
$result = [
    'success' => true,
    'data' => [
        'risk' => $riskLevel,
        'reasons' => array_map(function($reason) {
            // Sigurohuni që çdo string është UTF-8
            return mb_convert_encoding($reason, 'UTF-8', 'UTF-8');
        }, $reasons),
        // ...
    ]
];

// Përdorni JSON_UNESCAPED_UNICODE për të ruajtur karakteret Unicode
echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
?>
```

### 2. Përdorni mb_convert_encoding ose iconv

```php
// Opsioni 1: mb_convert_encoding
$cleanText = mb_convert_encoding($text, 'UTF-8', 'auto');

// Opsioni 2: iconv (heq karakteret e pavlefshme)
$cleanText = iconv('UTF-8', 'UTF-8//IGNORE', $text);

// Opsioni 3: Pastro karakteret e pavlefshme
$cleanText = filter_var($text, FILTER_SANITIZE_STRING, FILTER_FLAG_STRIP_HIGH);
```

### 3. Sigurohuni që PHP mbështet mbstring extension

Në `php.ini`, sigurohuni që:
```ini
extension=mbstring
```

### 4. Shembull i plotë për trajtimin e skedarëve .msg

```php
<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit();
}

if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
    $file = $_FILES['file'];
    $fileTmpPath = $file['tmp_name'];
    
    // Lexo skedarin
    $msgContent = file_get_contents($fileTmpPath);
    
    // Konverto në UTF-8 dhe pastro karakteret e pavlefshme
    $msgContent = mb_convert_encoding($msgContent, 'UTF-8', 'auto');
    $msgContent = iconv('UTF-8', 'UTF-8//IGNORE', $msgContent);
    
    // Nxjerr tekstin (përdorni logjikën tuaj)
    $extractedText = extractTextFromMsg($msgContent);
    
    // Analizo për phishing
    $result = analyzePhishing($extractedText);
    
    // Sigurohuni që të gjitha vlerat janë UTF-8
    $cleanResult = cleanArrayForJson($result);
    
    echo json_encode($cleanResult, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function cleanArrayForJson($array) {
    foreach ($array as $key => $value) {
        if (is_string($value)) {
            $array[$key] = mb_convert_encoding($value, 'UTF-8', 'UTF-8');
        } elseif (is_array($value)) {
            $array[$key] = cleanArrayForJson($value);
        }
    }
    return $array;
}
?>
```

## Testimi

Pas përditësimit, provoni të ngarkoni një skedar .msg dhe kontrolloni nëse problemi është zgjidhur.

