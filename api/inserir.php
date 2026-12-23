<?php
require_once __DIR__ . '/conexao.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder('erro', 'Acesso inválido.');

[$nome, $email, $telefone, $data] = dadosCliente();

$stmt = mysqli_prepare($conexao, 'INSERT INTO clientes (nome, email, telefone, data_nascimento) VALUES (?, ?, ?, ?)');
mysqli_stmt_bind_param($stmt, 'ssss', $nome, $email, $telefone, $data);
if (mysqli_stmt_execute($stmt)) {
    responder('sucesso', 'Cliente cadastrado com sucesso!', ['id' => mysqli_insert_id($conexao)]);
}
if (mysqli_errno($conexao) === 1062) responder('erro', 'Este e-mail já está cadastrado.');
responder('erro', 'Erro ao realizar o cadastro.');
