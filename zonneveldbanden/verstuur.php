<?php
// Verwerkt het contact-/afspraakformulier en mailt het naar het bedrijf.
// Pas $to aan als de berichten naar een ander adres moeten.
$to   = 'info@zonneveldbanden.nl';
$from = 'noreply@zonneveldbanden.nl'; // moet een adres op uw eigen domein zijn (anders wordt de mail vaak als spam gezien)

header('Content-Type: application/json; charset=utf-8');
function out($ok, $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok]); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 405);
if (!empty($_POST['website'])) out(true); // honeypot: bots vullen dit veld in

function clean($v) { return trim(str_replace(["\r", "\n"], ' ', strip_tags((string)$v))); }
$naam  = clean($_POST['naam'] ?? '');
$email = clean($_POST['email'] ?? '');
$tel   = clean($_POST['telefoon'] ?? '');
if ($naam === '' || $tel === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, 422);

$regels = ["Naam: $naam", "E-mail: $email", "Telefoon: $tel"];
foreach (['onderwerp' => 'Onderwerp', 'dienst' => 'Dienst', 'datum' => 'Voorkeursdatum', 'tijd' => 'Voorkeurstijd'] as $k => $label) {
    if (!empty($_POST[$k])) $regels[] = "$label: " . clean($_POST[$k]);
}
$regels[] = "\nBericht:\n" . trim(strip_tags((string)($_POST['bericht'] ?? '')));

$onderwerp = !empty($_POST['dienst']) ? 'Afspraakaanvraag website: ' . clean($_POST['dienst'])
           : 'Bericht via website' . (!empty($_POST['onderwerp']) ? ': ' . clean($_POST['onderwerp']) : '');
$headers = "From: Zonneveld Banden website <$from>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=utf-8\r\n";

out(mail($to, '=?UTF-8?B?' . base64_encode($onderwerp) . '?=', implode("\n", $regels), $headers), 200);
