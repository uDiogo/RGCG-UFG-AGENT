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

USER user
