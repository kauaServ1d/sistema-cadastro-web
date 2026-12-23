<?php
require_once __DIR__ . '/conexao.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder('erro', 'Acesso inválido.');

$id = (int) ($_POST['id'] ?? 0);
if ($id <= 0) responder('erro', 'Cliente inválido.');

$stmt = mysqli_prepare($conexao, 'DELETE FROM clientes WHERE id = ?');
mysqli_stmt_bind_param($stmt, 'i', $id);
if (mysqli_stmt_execute($stmt)) responder('sucesso', 'Cadastro excluído.');
responder('erro', 'Erro ao excluir o cadastro.');
