import type {
  Request,
  Response,
  NextFunction
} from 'express';

import type { CreateUsuarioInputDTO } from
  '../../../../aplicacao/dto/usuario/CreateUsuarioInputDTO';

import type { CreateUsuarioOutputDTO } from
  '../../../../aplicacao/dto/usuario/CreateUsuarioOutputDTO';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

import type { UseCase } from
  '../../../../aplicacao/usecase/UseCase';

import type { ListUsuarioOutputDTO } from
  '../../../../aplicacao/dto/usuario/ListUsuarioDTO';

import type {
  UpdateUsuarioInputDTO,
  UpdateUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/UpdateUsuarioDTO';

import type {
  AlterarSenhaInputDTO,
  AlterarSenhaOutputDTO
} from '../../../../aplicacao/dto/usuario/AlterarSenhaDTO';

import type {
  LoginUsuarioInputDTO,
  LoginUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/LoginUsuarioDTO';

export class UsuarioControle {

constructor(
  private readonly createUsuario: UseCase<
    CreateUsuarioInputDTO,
    CreateUsuarioOutputDTO
  >,

  private readonly findUsuario: UseCase<
    FindUsuarioInputDTO,
    FindUsuarioOutputDTO | null
  >,

  private readonly listUsuario: UseCase<
    void,
    ListUsuarioOutputDTO
  >,

  private readonly updateUsuario: UseCase<
    UpdateUsuarioInputDTO,
    UpdateUsuarioOutputDTO | null
  >,

  private readonly alterarSenhaUsuario: UseCase<
    AlterarSenhaInputDTO,
    AlterarSenhaOutputDTO | null
  >,

  private readonly loginUsuario: UseCase<
  LoginUsuarioInputDTO,
  LoginUsuarioOutputDTO | null
>
) {}

  criar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    const body = req.body;

    if (
      !body ||
      typeof body.nome !== 'string' ||
      typeof body.email !== 'string' ||
      typeof body.senha !== 'string' ||
      typeof body.telefone !== 'string'
    ) {
      res.status(400).json({
        erro: 'Dados inválidos para cadastro.'
      });
      return;
    }

    const input: CreateUsuarioInputDTO = {
      nome: body.nome,
      email: body.email,
      senha: body.senha,
      telefone: body.telefone
    };

    try {
      const resultado =
        await this.createUsuario.execute(input);

      res.status(201).json(resultado);

    } catch (error) {
      next(error);
    }
  };

  buscar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    const id = req.params.id;

    if (typeof id !== 'string' || !id.trim()) {
      res.status(400).json({
        erro: 'ID inválido.'
      });
      return;
    }

    try {
      const resultado =
        await this.findUsuario.execute({ id });

      if (!resultado) {
        res.status(404).json({
          erro: 'Usuário não encontrado.'
        });
        return;
      }

      res.status(200).json(resultado);

    } catch (error) {
      next(error);
    }
  };
  listar = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  try {
    const resultado = await this.listUsuario.execute();

    res.status(200).json(resultado);

  } catch (error) {
    next(error);
  }
};

atualizar = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  const id = req.params.id;
  const body = req.body;

  if (
    typeof id !== 'string' ||
    !id.trim() ||
    !body ||
    typeof body.nome !== 'string' ||
    typeof body.email !== 'string' ||
    typeof body.telefone !== 'string'
  ) {
    res.status(400).json({
      erro: 'Dados inválidos para atualização.'
    });
    return;
  }

  const input: UpdateUsuarioInputDTO = {
    id,
    nome: body.nome,
    email: body.email,
    telefone: body.telefone
  };

  try {
    const resultado =
      await this.updateUsuario.execute(input);

    if (!resultado) {
      res.status(404).json({
        erro: 'Usuário não encontrado.'
      });
      return;
    }

    res.status(200).json(resultado);

  } catch (error) {
    next(error);
  }
};
alterarSenha = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  const id = req.params.id;
  const body = req.body;

  if (
    typeof id !== 'string' ||
    !id.trim() ||
    !body ||
    typeof body.senhaAtual !== 'string' ||
    typeof body.novaSenha !== 'string'
  ) {
    res.status(400).json({
      erro: 'Dados inválidos para alteração de senha.'
    });
    return;
  }

  const input: AlterarSenhaInputDTO = {
    id,
    senhaAtual: body.senhaAtual,
    novaSenha: body.novaSenha
  };

  try {
    const resultado =
      await this.alterarSenhaUsuario.execute(input);

    if (!resultado) {
      res.status(404).json({
        erro: 'Usuário não encontrado.'
      });
      return;
    }

    res.status(200).json(resultado);

  } catch (error) {
    next(error);
  }
};
login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {

  const body = req.body;

  if (
    !body ||
    typeof body.email !== 'string' ||
    typeof body.senha !== 'string'
  ) {
    res.status(400).json({
      erro: 'Dados inválidos para login.'
    });
    return;
  }

  try {
    const resultado = await this.loginUsuario.execute({
      email: body.email,
      senha: body.senha
    });

    if (!resultado) {
      res.status(401).json({
        erro: 'E-mail ou senha incorretos.'
      });
      return;
    }

    res.status(200).json(resultado);

  } catch (error) {
    next(error);
  }
};
}