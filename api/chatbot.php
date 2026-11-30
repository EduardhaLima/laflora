<?php

require __DIR__ . '/conexao.php';

$dados = entrada();
exigirAutenticacao();

$opcoes = [
    'evento' => ['jantar', 'especial', 'presente'],
    'tamanho' => ['pequeno', 'medio', 'grande'],
    'sentimento' => ['felicidade', 'carinho', 'acolhimento'],
];
foreach ($opcoes as $campo => $valores) {
    if (!in_array($dados[$campo] ?? null, $valores, true)) {
        responder(false, 'Responda todas as perguntas do assistente com opções válidas.', [], 422);
    }
}

$rejeitados = $dados['rejeitados'] ?? [];
if (!is_array($rejeitados) || count($rejeitados) > 100) {
    responder(false, 'Reinicie a conversa para continuar.', [], 422);
}
foreach ($rejeitados as $id) {
    if (!is_string($id) || $id === '' || strlen($id) > 40) {
        responder(false, 'Recomendação inválida.', [], 422);
    }
}

try {
    // O catálogo atual não distingue produtos por tamanho.
    $params = [$dados['evento'], $dados['sentimento']];
    $filtro = 'AND evento = ? AND sentimento = ?';
    $ordem = 'id';
    if ($rejeitados) {
        $filtro = 'AND id NOT IN (' . implode(', ', array_fill(0, count($rejeitados), '?')) . ')';
        $ordem = 'CASE WHEN evento = ? AND sentimento = ? THEN 0 WHEN sentimento = ? THEN 1 WHEN evento = ? THEN 2 ELSE 3 END, id';
        $params = [...$rejeitados, ...$params, $dados['sentimento'], $dados['evento']];
    }
    $stmt = conectar()->prepare(
        "SELECT id, nome, descricao, preco, img
         FROM produtos
         WHERE ativo = 1 AND categoria IN ('mix', 'individuais')
         $filtro ORDER BY $ordem LIMIT 1"
    );
    $stmt->execute($params);
    $produto = $stmt->fetch();
} catch (PDOException $erro) {
    erroBanco($erro);
}

if (!$produto) {
    responder(true, $rejeitados ? 'Já mostrei todos os buquês disponíveis.' : 'Nenhum buquê disponível para essa combinação.', ['produto' => null]);
}

$produto['preco'] = (float) $produto['preco'];
responder(true, '', ['produto' => $produto]);
