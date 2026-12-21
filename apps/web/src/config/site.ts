/**
 * CONFIGURAÇÃO CENTRAL DO SITE
 * ---------------------------------------------------------------
 * Tudo que costuma mudar (contatos, Pix, Zelle, redes sociais,
 * fotos de fundo) está aqui. Edite os valores e salve: o site atualiza sozinho.
 *
 * Textos com tradução usam o formato { pt: '...', es: '...', en: '...' }.
 * Campo ainda sem informação: deixe '' (vazio) e o site esconde o que depende dele.
 *
 * Termos da casa: sempre "Instituição" e sempre
 * "contribuir/contribuição" em todos os idiomas.
 */
import type { Localized } from '../domain/types';

export const site = {
  /**
   * E-mail que recebe voluntários e contribuições de itens (botões de e-mail).
   * Enquanto estiver '' (vazio), o contato do rodapé, a chamada para voluntários
   * (Obras) e a de itens e serviços (Contribuir) ficam escondidos.
   */
  contactEmail: 'betty@iaprado.org',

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

  pix: {
    key: '05.564.028/0001-75',
    /** Tipo da chave: CNPJ, CPF, e-mail, telefone ou aleatória */
    keyType: { pt: 'CNPJ', es: 'CNPJ', en: 'CNPJ (Brazilian tax ID)' } as Localized,
    holder: 'Instituição Família de Deus',
    bank: 'Banco do Brasil',
    /** QR Code Pix fixo (sem valor), gerado a partir da chave acima. Trocou a chave? Gere outro. */
    qrImage: '/images/qrcode-pix.png',
  },

  zelle: {
    /** Nome do titular ('' = não aparece) */
    recipient: 'Renato Prado (Instituição Ana Prado)',
    /** E-mail ou telefone cadastrado no Zelle */
    contact: 'contributions@iaprado.org',
    /** Banco nos EUA ('' = não aparece) */
    bank: '',
    note: {
      pt: 'No campo de mensagem, escreva "Contribuição IAP".',
      es: 'En el campo de mensaje, escriba "Contribución IAP".',
      en: 'In the memo field, write "IAP Contribution".',
    } as Localized,
  },

  /** Redes sociais: deixe '' (vazio) para esconder o ícone */
  social: {
    instagram: '',
    facebook: '',
    youtube: '',
    /** Somente números com DDI, ex.: '5581999999999' */
    whatsapp: '',
  },
};
