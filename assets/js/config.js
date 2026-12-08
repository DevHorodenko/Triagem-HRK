/**
 * Configuração da camada de IA.
 *
 * AI_ENDPOINT: endereço da função serverless (api/analisar.js).
 * - Vazio: o app procura a função no mesmo domínio ("api/analisar"),
 *   que é o caso quando o projeto inteiro está publicado na Vercel.
 * - URL completa: use quando o site estiver no GitHub Pages e a função
 *   em outro domínio (configure ALLOWED_ORIGIN na Vercel).
 */
export const AI_ENDPOINT = '';
