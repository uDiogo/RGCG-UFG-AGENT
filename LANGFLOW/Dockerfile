FROM langflowai/langflow:1.11.5

# Instala as dependencias das extensoes usadas no flow
# - chromadb: vector store Chroma
# - cohere: embeddings e LLM Cohere
# - langchain-chroma: integracao langchain com Chroma
# - langchain-cohere: integracao langchain com Cohere
USER root
RUN pip install --no-cache-dir \
    chromadb \
    cohere \
    langchain-chroma \
    langchain-cohere

# Corrige o ponto de montagem para novos volumes herdarem a permissão de escrita do Langflow.
RUN mkdir -p /home/user/chroma_db && chown 1000:0 /home/user/chroma_db

USER user
