# Struktura e të dhënave për skedarët .msg

Kur backend-i analizon një skedar .msg, duhet të kthejë një strukturë të dhënash të veçantë që përmban informacione specifike për email.

## Struktura e përgjigjes JSON

```json
{
  "success": true,
  "data": {
    "riskLevel": "High",
    "riskScore": 69,
    "category": "Phishing / Scam",
    
    // Informacione email
    "from": "suspicious@example.com",
    "to": "victim@example.com",
    "subject": "Urgent: Verify your account",
    "date": "2024-01-15 10:30:00",
    
    // Bashkëngjitje (nëse ka)
    "attachments": [
      {
        "name": "invoice.pdf",
        "size": "245 KB"
      },
      {
        "name": "document.exe",
        "size": "1.2 MB"
      }
    ],
    
    // Link të zbuluar në email (mund të ketë më shumë se një)
    "detectedUrls": [
      {
        "url": "http://secure-paypal-login.example/verify-account",
        "domain": "secure-paypal-login.example",
        "tld": ".example"
      },
      {
        "url": "https://phishing-site.com/click-here",
        "domain": "phishing-site.com",
        "tld": ".com"
      }
    ],
    
    // Ose për backward compatibility, një URL i vetëm:
    "detectedUrl": "http://secure-paypal-login.example/verify-account",
    "domain": "secure-paypal-login.example",
    "tld": ".example",
    
    // Parapamje e përmbajtjes së email-it
    "bodyPreview": "Dear customer, please verify your account by clicking the link below...",
    
    // Risk indicators specifike për email
    "reasons": [
      "Email dërguesi duket i dyshimtë: suspicious@example.com",
      "Subjekti përmban fjalë kyçe të phishing: 'Urgent', 'Verify'",
      "Link në email nuk përdor HTTPS",
      "Bashkëngjitje e dyshimtë: document.exe",
      "Domain i përdorur në link nuk është i vërtetë i PayPal"
    ],
    
    // Safety tips specifike për email
    "tips": [
      "Mos klikoni në linkun në email",
      "Mos hapni bashkëngjitjet e dyshimta",
      "Kontrolloni adresën e dërguesit me kujdes",
      "Kontaktoni kompaninë direkt përmes website-it zyrtar",
      "Raporto email-in si phishing te provider-i i email-it tuaj",
      "Mos jepni informacione personale ose bankare"
    ]
  }
}
```

## Fusha të detajuara

### Informacione Email (të detyrueshme)
- `from`: Adresa e dërguesit të email-it
- `to`: Adresa e marrësit (mund të jetë null nëse nuk dihet)
- `subject`: Subjekti i email-it
- `date`: Data dhe ora e email-it (opsionale)

### Bashkëngjitje (opsionale)
- `attachments`: Array me objekte që përmbajnë:
  - `name`: Emri i skedarit
  - `size`: Madhësia e skedarit (opsionale)

### Link të zbuluar (të detyrueshme nëse ka)
- `detectedUrls`: Array me objekte që përmbajnë:
  - `url`: URL i plotë
  - `domain`: Domain i ekstraktuar
  - `tld`: Top-level domain
- Ose për backward compatibility:
  - `detectedUrl`: Një URL i vetëm
  - `domain`: Domain i ekstraktuar
  - `tld`: Top-level domain

### Parapamje e përmbajtjes (opsionale)
- `bodyPreview`: Një pjesë e përmbajtjes së email-it (maksimumi 200 karaktere)

### Risk Indicators (të detyrueshme)
- `reasons`: Array me stringje që përshkruajnë arsyet e rrezikut
- Duhet të jenë specifike për email, jo të përgjithshme

### Safety Tips (të detyrueshme)
- `tips`: Array me stringje që përmbajnë këshilla sigurie
- Duhet të jenë specifike për email phishing

## Shembull i implementimit në PHP

```php
<?php
// ... kodi për të lexuar skedarin .msg ...

// Ekstrakto informacione nga .msg
$from = extractFrom($msgContent);
$to = extractTo($msgContent);
$subject = extractSubject($msgContent);
$date = extractDate($msgContent);
$body = extractBody($msgContent);
$attachments = extractAttachments($msgContent);
$urls = extractUrls($body);

// Analizo për phishing
$riskScore = calculateRiskScore($from, $subject, $urls, $attachments);
$riskLevel = getRiskLevel($riskScore);
$category = getCategory($riskLevel);

// Krijoni reasons specifike për email
$reasons = [];
if (isSuspiciousSender($from)) {
    $reasons[] = "Email dërguesi duket i dyshimtë: " . $from;
}
if (hasPhishingKeywords($subject)) {
    $reasons[] = "Subjekti përmban fjalë kyçe të phishing: '" . $subject . "'";
}
foreach ($urls as $url) {
    if (!isSecureUrl($url)) {
        $reasons[] = "Link në email nuk përdor HTTPS";
    }
    if (isSuspiciousDomain($url)) {
        $reasons[] = "Domain i përdorur në link është i dyshimtë";
    }
}
if (hasSuspiciousAttachments($attachments)) {
    $reasons[] = "Bashkëngjitje e dyshimtë e zbuluar";
}

// Krijoni tips specifike për email
$tips = [
    "Mos klikoni në linkun në email",
    "Mos hapni bashkëngjitjet e dyshimta",
    "Kontrolloni adresën e dërguesit me kujdes",
    "Kontaktoni kompaninë direkt përmes website-it zyrtar",
    "Raporto email-in si phishing te provider-i i email-it tuaj",
    "Mos jepni informacione personale ose bankare"
];

// Krijoni strukturën e përgjigjes
$result = [
    'riskLevel' => $riskLevel,
    'riskScore' => $riskScore,
    'category' => $category,
    'from' => $from,
    'to' => $to,
    'subject' => $subject,
    'date' => $date,
    'attachments' => $attachments,
    'detectedUrls' => array_map(function($url) {
        return [
            'url' => $url,
            'domain' => extractDomain($url),
            'tld' => extractTld($url)
        ];
    }, $urls),
    'bodyPreview' => substr($body, 0, 200),
    'reasons' => $reasons,
    'tips' => $tips
];

// Sigurohuni që të gjitha stringjet janë UTF-8
$result = cleanArrayForJson($result);

echo json_encode([
    'success' => true,
    'data' => $result
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
?>
```

## Shënime të rëndësishme

1. **Encoding**: Sigurohuni që të gjitha stringjet janë UTF-8 para se t'i ktheni në JSON
2. **Backward Compatibility**: Nëse keni vetëm një URL, mund të përdorni `detectedUrl` në vend të `detectedUrls`
3. **Risk Indicators**: Duhet të jenë specifike për email, jo të përgjithshme si "URL does not use HTTPS"
4. **Safety Tips**: Duhet të jenë specifike për email phishing, jo të përgjithshme

