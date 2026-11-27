-- Connect to log_intelligence_db.
-- Requires pgvector and the existing logs table.
-- Execute after Hibernate creates the application tables.

CREATE TABLE IF NOT EXISTS public.log_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    log_id UUID NOT NULL REFERENCES public.logs(id) ON DELETE CASCADE,
    model_name VARCHAR(100) NOT NULL,
    embedding VECTOR(384) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_log_embeddings_log_model
        UNIQUE (log_id, model_name)
);
