/**
 * CONFIGURAÇÃO CENTRAL DO SITE
 * ---------------------------------------------------------------
 * Tudo que costuma mudar (contatos, Pix, Zelle, números, redes sociais,
 * fotos de fundo) está aqui. Edite os valores e salve: o site atualiza sozinho.
 *
 * Textos com tradução usam o formato { pt: '...', es: '...', en: '...' }.
 * Valores marcados com [PREENCHER] são placeholders.
 *
 * Termos da casa: sempre "Instituição" e sempre
 * "contribuir/contribuição" em todos os idiomas.
 */
import type { Localized, Stat } from '../domain/types';

export const site = {
  /** E-mail que recebe voluntários e contribuições de itens (botões de e-mail) */
  contactEmail: 'contato@exemplo.org',

  /** Endereço / cidade exibido no rodapé */
  location: 'Pau Amarelo, Paulista – PE, Brasil',

  /**
   * Foto de fundo do site (capa e todas as páginas). É usada exatamente como
   * está no arquivo, sem recompressão: para máxima qualidade, salve a imagem
   * original em public/images/ e aponte para ela aqui.
   */
  backgroundImage: {
    src: '/images/instituicao.webp',
    width: 1672,
    height: 941,
    /** Ponto focal ao recortar em telas estreitas (celular): CSS object-position */
    focus: '35% 60%',
  },

  /** Foto pequena de vovó Ana na capa */
  anaPhoto: '/images/ana.jpg',

  /** Números de impacto (página Inicial). Recomendado: 3 ou 4. */
  impactNumbers: [
    { value: 120, prefix: '+', label: { pt: 'famílias atendidas', es: 'familias atendidas', en: 'families served' } },
    { value: 1500, suffix: ' kg', label: { pt: 'de carne distribuídos', es: 'de carne distribuidos', en: 'of meat distributed' } },
    { value: 40, label: { pt: 'voluntários', es: 'voluntarios', en: 'volunteers' } },
    { value: 3, label: { pt: 'anos de atuação', es: 'años de actividad', en: 'years of work' } },
  ] satisfies Stat[],

  /** Números financeiros (página Contribuir) */
  financialNumbers: [
    { value: 25000, format: 'currencyBRL', label: { pt: 'recebidos em contribuições em 2025', es: 'recibidos en contribuciones en 2025', en: 'received in contributions in 2025' } },
    { value: 100, suffix: '%', label: { pt: 'das contribuições vão para as obras', es: 'de las contribuciones va a las obras', en: 'of contributions go to our projects' } },
    { value: 35, format: 'currencyBRL', label: { pt: 'alimentam uma família por uma semana', es: 'alimentan a una familia por una semana', en: 'feed a family for a week' } },
  ] satisfies Stat[],

  pix: {
    key: '[PREENCHER-chave-pix]',
    /** Tipo da chave: CNPJ, CPF, e-mail, telefone ou aleatória */
    keyType: { pt: 'CNPJ', es: 'CNPJ', en: 'CNPJ (Brazilian tax ID)' } as Localized,
    holder: 'Instituição Ana Prado',
    bank: '[PREENCHER banco]',
    qrImage: '/images/qrcode-pix.png',
  },

  zelle: {
    recipient: '[PREENCHER nome do titular]',
    /** E-mail ou telefone cadastrado no Zelle */
    contact: '[PREENCHER e-mail ou telefone Zelle]',
    bank: '[PREENCHER banco nos EUA]',
    note: {
      pt: 'No campo de mensagem, escreva "Contribuição IAP".',
      es: 'En el campo de mensaje, escriba "Contribución IAP".',
      en: 'In the memo field, write "IAP Contribution".',
    } as Localized,
  },

  /** Redes sociais: deixe '' (vazio) para esconder o ícone */
  social: {
    instagram: 'https://instagram.com/[PREENCHER]',
    facebook: '',
    youtube: '',
    /** Somente números com DDI, ex.: '5581999999999' */
    whatsapp: '',
  },
};
