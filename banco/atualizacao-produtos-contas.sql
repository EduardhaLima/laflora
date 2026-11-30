CREATE TABLE IF NOT EXISTS sequencia_produtos (
    chave TINYINT UNSIGNED PRIMARY KEY,
    ultimo BIGINT UNSIGNED NOT NULL
) ENGINE=InnoDB;

INSERT INTO sequencia_produtos (chave, ultimo)
SELECT 1, COALESCE(MAX(CAST(SUBSTRING(id, 6) AS UNSIGNED)), 0)
FROM produtos WHERE id REGEXP '^prod-[0-9]{1,19}$'
ON DUPLICATE KEY UPDATE ultimo = GREATEST(sequencia_produtos.ultimo, VALUES(ultimo));

ALTER TABLE pedidos
    DROP FOREIGN KEY fk_pedidos_usuario,
    MODIFY usuario_id INT UNSIGNED NULL,
    ADD CONSTRAINT fk_pedidos_usuario_opcional FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL;
