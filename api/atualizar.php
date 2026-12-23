<?php
require_once __DIR__ . '/conexao.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder('erro', 'Acesso inválido.');

$id = (int) ($_POST['id'] ?? 0);
if ($id <= 0) responder('erro', 'Cliente inválido.');
[$nome, $email, $telefone, $data] = dadosCliente();

$stmt = mysqli_prepare($conexao, 'UPDATE clientes SET nome = ?, email = ?, telefone = ?, data_nascimento = ? WHERE id = ?');
mysqli_stmt_bind_param($stmt, 'ssssi', $nome, $email, $telefone, $data, $id);
if (mysqli_stmt_execute($stmt)) responder('sucesso', 'Cadastro atualizado com sucesso!');
if (mysqli_errno($conexao) === 1062) responder('erro', 'Este e-mail já está cadastrado.');
responder('erro', 'Erro ao atualizar o cadastro.');
