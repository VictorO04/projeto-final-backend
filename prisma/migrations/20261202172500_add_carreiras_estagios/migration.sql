CREATE TABLE "carreiras_estagios" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "curso" TEXT,
    "empresa" TEXT,
    "link" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "carreiras_estagios_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "carreiras_estagios_tipo_idx" ON "carreiras_estagios"("tipo");
