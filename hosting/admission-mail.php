<?php
declare(strict_types=1);

/*
 * St. Prosper College of Health Sciences — admission notification endpoint.
 * Upload this file to: public_html/api/admission-mail.php
 * Replace the placeholder below with the same random token stored as the
 * Cloudflare Worker secret MAIL_API_TOKEN. Never commit a real token.
 */
const MAIL_API_TOKEN = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const SCHOOL_EMAIL = 'info@spchs.ac.ug';
const SCHOOL_FROM = 'info@spchs.ac.ug';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $data) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'Method not allowed']);
}

$authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
if (!preg_match('/^Bearer\\s+(.+)$/i', $authorization, $matches)) {
    respond(401, ['ok' => false, 'error' => 'Unauthorized']);
}
$provided = trim($matches[1]);
if (strlen(MAIL_API_TOKEN) < 48 ||
    !hash_equals(MAIL_API_TOKEN, $provided)) {
    respond(403, ['ok' => false, 'error' => 'Forbidden']);
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 20000) {
    respond(413, ['ok' => false, 'error' => 'Request too large']);
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    respond(400, ['ok' => false, 'error' => 'Invalid JSON']);
}

$reference = trim((string)($data['reference'] ?? ''));
$name = trim((string)($data['name'] ?? ''));
$email = trim((string)($data['email'] ?? ''));
$phone = trim((string)($data['phone'] ?? ''));
$program = trim((string)($data['program'] ?? ''));
$message = trim((string)($data['message'] ?? ''));

if ($reference === '' || $name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $program === '') {
    respond(400, ['ok' => false, 'error' => 'Required application fields are missing']);
}
foreach ([$reference, $name, $email, $phone, $program, $message] as $field) {
    if (preg_match('/[\\r\\n]/', $field)) {
        respond(400, ['ok' => false, 'error' => 'Invalid field content']);
    }
}

$subject = 'New admission application - ' . $reference;
$body = implode("\r\n", [
    'A new application has been submitted to St. Prosper College of Health Sciences.',
    '',
    'Reference: ' . $reference,
    'Applicant: ' . $name,
    'Email: ' . $email,
    'Phone: ' . ($phone !== '' ? $phone : 'Not provided'),
    'Programme: ' . $program,
    'Message: ' . ($message !== '' ? $message : 'Not provided'),
    '',
    'The application has also been saved in the admissions database. Review it in the Admin Portal.'
]);
$headers = [
    'From: St. Prosper College Admissions <' . SCHOOL_FROM . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . PHP_VERSION
];

$sent = @mail(SCHOOL_EMAIL, $subject, $body, implode("\r\n", $headers));
if (!$sent) {
    error_log('Admission email could not be handed to the local mail transport. Reference: ' . $reference);
    respond(502, ['ok' => false, 'error' => 'The hosting mail transport did not accept the message']);
}

respond(200, ['ok' => true, 'reference' => $reference, 'accepted' => true]);
