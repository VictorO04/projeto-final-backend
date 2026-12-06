const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const responseRef = (name) => ({ $ref: `#/components/responses/${name}` });

const json = (schema) => ({
    "application/json": { schema }
});

const envelope = (data) => ({
    type: "object",
    required: ["sucesso", "mensagem", "dados"],
    properties: {
        sucesso: { type: "boolean", enum: [true] },
        mensagem: { type: "string" },
        dados: data
    }
});

const errorResponses = (codes) => Object.fromEntries(
    codes.map((code) => [code, responseRef({
        400: "BadRequest",
        401: "Unauthorized",
        403: "Forbidden",
        404: "NotFound",
        409: "Conflict",
        429: "TooManyRequests",
        500: "InternalError"
    }[code])])
);

const response = (description, schema) => ({
    description,
    content: json(schema)
});

const idParameter = {
    name: "id",
    in: "path",
    required: true,
    description: "Identificador numérico do registro.",
    schema: { type: "integer", minimum: 1, example: 1 }
};

const listSchema = (schemaName) => envelope({
    type: "object",
    required: ["total", "itens"],
    properties: {
        total: { type: "integer", description: "Quantidade de registros retornados." },
        itens: { type: "array", items: ref(schemaName) }
    }
});

const itemSchema = (schemaName) => envelope({
    type: "object",
    required: ["item"],
    properties: { item: ref(schemaName) }
});

const resourcePaths = ({
    path,
    tag,
    plural,
    singular,
    schema,
    requestSchema,
    filters = [],
    secured = true,
    conflict = false,
    deleteSchema
}) => {
    const authResponses = secured ? ["401", "403"] : [];
    const writeSecurity = secured ? [{ BearerAuth: [] }] : undefined;
    const errors = (codes) => errorResponses([...codes, "429", "500"]);

    return {
        [path]: {
            get: {
                tags: [tag],
                summary: `Listar ${plural}`,
                description: `Retorna os registros de ${plural.toLowerCase()}${filters.length ? " com os filtros opcionais informados" : ""}.`,
                operationId: `listar${tag.replace(/\s/g, "")}`,
                parameters: filters,
                responses: {
                    "200": response(`${plural} listados com sucesso.`, listSchema(schema)),
                    ...errors(["400"])
                }
            },
            post: {
                tags: [tag],
                summary: `Cadastrar ${singular}`,
                description: secured
                    ? "Requer um token Bearer de um usuário com perfil ADMIN."
                    : "Cria uma conta de usuário. A senha é armazenada com hash e nunca é retornada pela API.",
                operationId: `criar${tag.replace(/\s/g, "")}`,
                ...(writeSecurity ? { security: writeSecurity } : {}),
                requestBody: {
                    required: true,
                    content: json(ref(requestSchema))
                },
                responses: {
                    "201": response(`${singular} criado com sucesso.`, itemSchema(schema)),
                    ...errors([...authResponses, "400", ...(conflict ? ["409"] : [])])
                }
            }
        },
        [`${path}/{id}`]: {
            parameters: [idParameter],
            get: {
                tags: [tag],
                summary: `Consultar ${singular} por ID`,
                operationId: `buscar${tag.replace(/\s/g, "")}PorId`,
                responses: {
                    "200": response(`${singular} encontrado.`, itemSchema(schema)),
                    ...errors(["400", "404"])
                }
            },
            put: {
                tags: [tag],
                summary: `Atualizar ${singular}`,
                description: secured
                    ? "Requer um token Bearer de um usuário ADMIN. Os campos enviados são atualizados; campos omitidos permanecem inalterados."
                    : "Os campos enviados são atualizados; campos omitidos permanecem inalterados.",
                operationId: `atualizar${tag.replace(/\s/g, "")}`,
                ...(writeSecurity ? { security: writeSecurity } : {}),
                requestBody: {
                    required: true,
                    content: json(ref(`${requestSchema}Update`))
                },
                responses: {
                    "200": response(`${singular} atualizado com sucesso.`, itemSchema(schema)),
                    ...errors([...authResponses, "400", "404", ...(conflict ? ["409"] : [])])
                }
            },
            delete: {
                tags: [tag],
                summary: `Excluir ${singular}`,
                description: secured ? "Requer um token Bearer de um usuário ADMIN." : undefined,
                operationId: `excluir${tag.replace(/\s/g, "")}`,
                ...(writeSecurity ? { security: writeSecurity } : {}),
                responses: {
                    "200": response(`${singular} excluído com sucesso.`, deleteSchema || itemSchema(schema)),
                    ...errors([...authResponses, "400", "404"])
                }
            }
        }
    };
};

const query = (name, description) => ({
    name,
    in: "query",
    required: false,
    description,
    schema: { type: "string" }
});

const date = (description) => ({
    type: "string",
    format: "date",
    nullable: true,
    description
});

const timestamp = { type: "string", format: "date-time", readOnly: true };
const nullableString = { type: "string", nullable: true };

const schemas = {
    ErrorResponse: {
        type: "object",
        required: ["sucesso", "mensagem", "dados"],
        properties: {
            sucesso: { type: "boolean", enum: [false] },
            mensagem: { type: "string", example: "Recurso não encontrado." },
            dados: { type: "object", nullable: true, example: null }
        }
    },
    Usuario: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            nome: { type: "string", example: "Ada Lovelace" },
            email: { type: "string", format: "email", example: "ada@example.com" },
            frase: { ...nullableString, example: "A imaginação é a descoberta." },
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    UsuarioCreate: {
        type: "object",
        required: ["nome", "email", "senha"],
        properties: {
            nome: { type: "string", example: "Ada Lovelace" },
            email: { type: "string", format: "email", example: "ada@example.com" },
            senha: { type: "string", format: "password", writeOnly: true, example: "senha-segura" },
            frase: { ...nullableString, example: "A imaginação é a descoberta." }
        }
    },
    UsuarioCreateUpdate: {
        type: "object",
        minProperties: 1,
        properties: {
            nome: { type: "string" },
            email: { type: "string", format: "email" },
            senha: { type: "string", format: "password", writeOnly: true },
            frase: nullableString
        }
    },
    UsuarioLogin: {
        type: "object",
        required: ["email", "senha"],
        properties: {
            email: { type: "string", format: "email", example: "ada@example.com" },
            senha: { type: "string", format: "password", writeOnly: true, example: "senha-segura" }
        }
    },
    UsuarioLoginResult: envelope({
        type: "object",
        required: ["token", "usuario"],
        properties: {
            token: { type: "string", description: "JWT válido por 24 horas." },
            usuario: {
                type: "object",
                properties: {
                    id: { type: "integer" },
                    nome: { type: "string" },
                    email: { type: "string", format: "email" },
                    frase: nullableString
                }
            }
        }
    }),
    Filosofo: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            nome: { type: "string" },
            biografia: nullableString,
            dataNascimento: timestamp,
            dataFalecimento: timestamp,
            urlImagem: nullableString,
            correnteId: { type: "integer", nullable: true },
            corrente: { ...ref("CorrenteFilosofica"), nullable: true },
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    FilosofoCreate: {
        type: "object",
        required: ["nome", "correnteId"],
        properties: {
            nome: { type: "string", example: "Sócrates" },
            biografia: nullableString,
            dataNascimento: date("Data no formato AAAA-MM-DD."),
            dataFalecimento: date("Data no formato AAAA-MM-DD."),
            urlImagem: nullableString,
            correnteId: { type: "integer", minimum: 1 }
        }
    },
    CorrenteFilosofica: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            nome: { type: "string" },
            descricao: nullableString,
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    CorrenteFilosoficaCreate: {
        type: "object",
        required: ["nome"],
        properties: {
            nome: { type: "string", example: "Estoicismo" },
            descricao: nullableString
        }
    },
    Obra: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            titulo: { type: "string" },
            resumo: { type: "string" },
            tipo: { type: "string" },
            dataPublicacao: timestamp,
            dataComposicao: timestamp,
            urlImagem: nullableString,
            filosofoId: { type: "integer" },
            filosofo: ref("Filosofo"),
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    ObraCreate: {
        type: "object",
        required: ["titulo", "resumo", "tipo", "filosofoId"],
        properties: {
            titulo: { type: "string", example: "A República" },
            resumo: { type: "string" },
            tipo: { type: "string", example: "Livro" },
            dataPublicacao: date("Data no formato AAAA-MM-DD."),
            dataComposicao: date("Data no formato AAAA-MM-DD."),
            urlImagem: nullableString,
            filosofoId: { type: "integer", minimum: 1 }
        }
    },
    Noticia: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            titulo: { type: "string" },
            resumo: { type: "string" },
            conteudoCompleto: { type: "string" },
            dataPublicacao: timestamp,
            tipo: { type: "string" },
            urlImagem: nullableString,
            urlNoticia: { type: "string", format: "uri" },
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    NoticiaCreate: {
        type: "object",
        required: ["titulo", "resumo", "conteudoCompleto", "dataPublicacao", "tipo", "urlNoticia"],
        properties: {
            titulo: { type: "string" },
            resumo: { type: "string" },
            conteudoCompleto: { type: "string" },
            dataPublicacao: date("Data no formato AAAA-MM-DD."),
            tipo: { type: "string" },
            urlImagem: nullableString,
            urlNoticia: { type: "string", format: "uri" }
        }
    },
    Video: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            titulo: { type: "string" },
            url: { type: "string", format: "uri" },
            banner: nullableString,
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    VideoCreate: {
        type: "object",
        required: ["titulo", "url"],
        properties: {
            titulo: { type: "string" },
            url: { type: "string", format: "uri" },
            banner: nullableString
        }
    },
    Questao: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            enunciado: { type: "string" },
            banca: nullableString,
            ano: { type: "integer", nullable: true },
            alternativaA: { type: "string" },
            alternativaB: { type: "string" },
            alternativaC: { type: "string" },
            alternativaD: { type: "string" },
            alternativaE: nullableString,
            correta: { type: "string", description: "Identificação ou texto da alternativa correta." },
            correcao: { type: "string" },
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    QuestaoCreate: {
        type: "object",
        required: ["enunciado", "alternativaA", "alternativaB", "alternativaC", "alternativaD", "correta", "correcao"],
        properties: {
            enunciado: { type: "string" },
            banca: nullableString,
            ano: { type: "integer", nullable: true },
            alternativaA: { type: "string" },
            alternativaB: { type: "string" },
            alternativaC: { type: "string" },
            alternativaD: { type: "string" },
            alternativaE: nullableString,
            correta: { type: "string" },
            correcao: { type: "string" }
        }
    },
    CarreiraEstagio: {
        type: "object",
        properties: {
            id: { type: "integer", readOnly: true },
            titulo: { type: "string" },
            tipo: { type: "string", enum: ["CARREIRA", "ESTAGIO"] },
            descricao: { type: "string" },
            curso: nullableString,
            empresa: nullableString,
            link: nullableString,
            criadoEm: timestamp,
            atualizadoEm: timestamp
        }
    },
    CarreiraEstagioCreate: {
        type: "object",
        required: ["titulo", "tipo", "descricao"],
        properties: {
            titulo: { type: "string" },
            tipo: { type: "string", enum: ["CARREIRA", "ESTAGIO"] },
            descricao: { type: "string" },
            curso: nullableString,
            empresa: nullableString,
            link: nullableString
        }
    }
};

const partialSchema = (sourceName) => {
    const source = schemas[sourceName];
    return {
        type: "object",
        minProperties: 1,
        properties: { ...source.properties }
    };
};

for (const name of ["Filosofo", "CorrenteFilosofica", "Obra", "Noticia", "Video", "Questao", "CarreiraEstagio"]) {
    schemas[`${name}CreateUpdate`] = partialSchema(`${name}Create`);
}

const paths = {
    "/": {
        get: {
            tags: ["Sistema"],
            summary: "Verificar disponibilidade da API",
            operationId: "healthCheck",
            responses: {
                "200": response("Servidor disponível.", {
                    type: "object",
                    required: ["status"],
                    properties: { status: { type: "string", example: "ok" } }
                })
            }
        }
    },
    "/api/usuarios": {
        get: {
            tags: ["Usuários"],
            summary: "Listar usuários",
            description: "Aceita filtros opcionais por nome e e-mail. Senhas nunca são incluídas na resposta.",
            operationId: "listarUsuarios",
            parameters: [query("nome", "Busca parcial, sem distinção entre maiúsculas e minúsculas."), query("email", "Busca parcial, sem distinção entre maiúsculas e minúsculas.")],
            responses: {
                "200": response("Usuários listados com sucesso.", listSchema("Usuario")),
                ...errorResponses(["429", "500"])
            }
        },
        post: {
            tags: ["Usuários"],
            summary: "Cadastrar usuário",
            operationId: "cadastrarUsuario",
            requestBody: { required: true, content: json(ref("UsuarioCreate")) },
            responses: {
                "201": response("Usuário criado com sucesso.", itemSchema("Usuario")),
                ...errorResponses(["400", "409", "429", "500"])
            }
        }
    },
    "/api/usuarios/login": {
        post: {
            tags: ["Usuários"],
            summary: "Autenticar usuário",
            description: "Retorna um token JWT com validade de 24 horas. Use-o como `Bearer <token>` nas rotas protegidas.",
            operationId: "loginUsuario",
            requestBody: { required: true, content: json(ref("UsuarioLogin")) },
            responses: {
                "200": response("Login realizado com sucesso.", ref("UsuarioLoginResult")),
                ...errorResponses(["400", "401", "429", "500"])
            }
        }
    }
};

const resources = [
    {
        path: "/api/filosofos",
        tag: "Filósofos",
        plural: "Filósofos",
        singular: "Filósofo",
        schema: "Filosofo",
        requestSchema: "FilosofoCreate",
        conflict: true,
        filters: [query("corrente", "Busca parcial pelo nome da corrente filosófica.")]
    },
    {
        path: "/api/correntes-filosoficas",
        tag: "Correntes filosóficas",
        plural: "Correntes filosóficas",
        singular: "Corrente filosófica",
        schema: "CorrenteFilosofica",
        requestSchema: "CorrenteFilosoficaCreate",
        conflict: true
    },
    {
        path: "/api/obras",
        tag: "Obras",
        plural: "Obras",
        singular: "Obra",
        schema: "Obra",
        requestSchema: "ObraCreate",
        filters: [query("titulo", "Busca parcial pelo título."), query("tipo", "Busca parcial pelo tipo.")]
    },
    {
        path: "/api/noticias",
        tag: "Notícias",
        plural: "Notícias",
        singular: "Notícia",
        schema: "Noticia",
        requestSchema: "NoticiaCreate",
        conflict: true,
        filters: [query("titulo", "Busca parcial pelo título."), query("tipo", "Busca parcial pelo tipo.")]
    },
    {
        path: "/api/videos",
        tag: "Vídeos",
        plural: "Vídeos",
        singular: "Vídeo",
        schema: "Video",
        requestSchema: "VideoCreate"
    },
    {
        path: "/api/questoes",
        tag: "Questões",
        plural: "Questões",
        singular: "Questão",
        schema: "Questao",
        requestSchema: "QuestaoCreate",
        filters: [query("banca", "Busca parcial pelo nome da banca.")]
    },
    {
        path: "/api/carreiras-estagios",
        tag: "Carreiras e estágios",
        plural: "Carreiras e estágios",
        singular: "Registro de carreira ou estágio",
        schema: "CarreiraEstagio",
        requestSchema: "CarreiraEstagioCreate",
        filters: [{
            ...query("tipo", "Filtra por tipo de oportunidade."),
            schema: { type: "string", enum: ["CARREIRA", "ESTAGIO"] }
        }]
    }
];

for (const resource of resources) {
    Object.assign(paths, resourcePaths(resource));
}

const userPaths = resourcePaths({
    path: "/api/usuarios",
    tag: "Usuários",
    plural: "Usuários",
    singular: "Usuário",
    schema: "Usuario",
    requestSchema: "UsuarioCreate",
    filters: [query("nome", "Busca parcial por nome."), query("email", "Busca parcial por e-mail.")],
    secured: false,
    deleteSchema: envelope({
        type: "object",
        required: ["deletado"],
        properties: { deletado: { type: "string", description: "Nome do usuário excluído." } }
    })
});

paths["/api/usuarios/{id}"] = {
    ...userPaths["/api/usuarios/{id}"],
    put: {
        ...userPaths["/api/usuarios/{id}"].put,
        description: "Requer autenticação. O próprio usuário ou um administrador pode alterar a conta; campos omitidos permanecem inalterados.",
        security: [{ BearerAuth: [] }],
        responses: {
            ...userPaths["/api/usuarios/{id}"].put.responses,
            ...errorResponses(["400", "401", "403", "404", "409"])
        }
    },
    delete: {
        ...userPaths["/api/usuarios/{id}"].delete,
        description: "Requer autenticação. O próprio usuário ou um administrador pode excluir a conta.",
        security: [{ BearerAuth: [] }],
        responses: {
            ...userPaths["/api/usuarios/{id}"].delete.responses,
            ...errorResponses(["400", "401", "403", "404"])
        }
    }
};

export default {
    openapi: "3.0.3",
    info: {
        title: "FiloDevs API",
        version: "1.0.0",
        description: [
            "API REST da plataforma FiloDevs para gerenciamento de conteúdos de Filosofia, usuários e oportunidades.",
            "",
            "As operações de consulta são públicas. Para criar, atualizar ou excluir conteúdo editorial, autentique-se como administrador. O gerenciamento da própria conta requer um token válido; administradores também podem gerenciar contas de terceiros.",
            "",
            "Todas as requisições com corpo devem usar `Content-Type: application/json`. Erros seguem o formato `{ sucesso: false, mensagem, dados: null }`. A API limita cada IP a 100 requisições por janela de 15 minutos."
        ].join("\n")
    },
    servers: [{ url: "/", description: "Servidor atual" }],
    tags: [
        { name: "Sistema", description: "Disponibilidade do serviço." },
        { name: "Usuários", description: "Cadastro, autenticação e gerenciamento de contas." },
        ...resources.map(({ tag }) => ({ name: tag, description: `Operações de ${tag.toLowerCase()}.` }))
    ],
    paths,
    components: {
        securitySchemes: {
            BearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
                description: "Token JWT retornado por `POST /api/usuarios/login`."
            }
        },
        schemas,
        responses: {
            BadRequest: { description: "Requisição inválida.", content: json(ref("ErrorResponse")) },
            Unauthorized: { description: "Token ausente, inválido ou expirado.", content: json(ref("ErrorResponse")) },
            Forbidden: { description: "Acesso não autorizado para este usuário ou perfil.", content: json(ref("ErrorResponse")) },
            NotFound: { description: "Registro não encontrado.", content: json(ref("ErrorResponse")) },
            Conflict: { description: "Conflito com um registro existente, como e-mail ou nome duplicado.", content: json(ref("ErrorResponse")) },
            TooManyRequests: { description: "Limite de 100 requisições por IP a cada 15 minutos excedido.", content: json(ref("ErrorResponse")) },
            InternalError: { description: "Erro interno do servidor.", content: json(ref("ErrorResponse")) }
        }
    }
};
