export interface SenhaHasher {
  gerarHash(senha: string): Promise<string>;

  comparar(
    senha: string,
    hash: string
  ): Promise<boolean>;
}