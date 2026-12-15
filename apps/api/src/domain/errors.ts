/** Erros de negócio. A camada HTTP traduz cada um em um status. */
export class DomainError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {
  constructor(public readonly fields: Record<string, string>) {
    super('validation_error', 'Dados inválidos');
  }
}

export class NotFoundError extends DomainError {
  constructor(what: string) {
    super('not_found', `${what} não encontrado`);
  }
}

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super('invalid_credentials', 'E-mail ou senha incorretos');
  }
}

/** Entrou com a senha provisória: só pode trocar a senha (ou sair) */
export class PasswordChangeRequiredError extends DomainError {
  constructor() {
    super('password_change_required', 'Crie sua senha antes de continuar');
  }
}

export class UnauthorizedError extends DomainError {
  constructor() {
    super('unauthorized', 'Login necessário');
  }
}
