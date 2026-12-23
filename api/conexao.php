<?php
header('Content-Type: application/json; charset=UTF-8');

function responder($status, $mensagem, $extra = []) {
    echo json_encode(array_merge(['status' => $status, 'mensagem' => $mensagem], $extra));
    exit;
}

$config = require __DIR__ . '/config.php';
$conexao = mysqli_connect($config['host'], $config['usuario'], $config['senha'], $config['banco']);
if (!$conexao) {
    http_response_code(500);
    responder('erro', 'Erro ao conectar ao banco de dados.');
}
mysqli_set_charset($conexao, 'utf8mb4');

// Valida os dados do cliente; devolve array limpo ou encerra com erro JSON.
function dadosCliente() {
    $nome = trim($_POST['nome'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $telefone = trim($_POST['telefone'] ?? '');
    $data = $_POST['data_nascimento'] ?? '';

    if (mb_strlen($nome) < 3) responder('erro', 'Informe o nome completo.');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) responder('erro', 'Informe um e-mail válido.');
    $digitos = preg_replace('/\D/', '', $telefone);
    if (strlen($digitos) < 10 || strlen($digitos) > 11) responder('erro', 'Informe um telefone com DDD.');
    $dt = DateTime::createFromFormat('Y-m-d', $data);
    if (!$dt || $dt->format('Y-m-d') !== $data) responder('erro', 'Informe uma data de nascimento válida.');
    if ($dt > new DateTime('today')) responder('erro', 'A data de nascimento não pode ser no futuro.');

    return [$nome, $email, $telefone, $data];
}
