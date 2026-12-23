<?php
require_once __DIR__ . '/conexao.php';

$resultado = mysqli_query($conexao, 'SELECT id, nome, email, telefone, data_nascimento FROM clientes ORDER BY nome');
$clientes = [];
while ($linha = mysqli_fetch_assoc($resultado)) {
    $linha['id'] = (int) $linha['id'];
    $clientes[] = $linha;
}
responder('sucesso', 'OK', ['clientes' => $clientes]);
