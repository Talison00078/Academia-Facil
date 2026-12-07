import {
    Request,
    Response,
    NextFunction
} from 'express';

import { UseCase } from '../../../../aplicacao/usecase/UseCase';

import {
    FindMensalidadeInputDTO
} from '../../../../aplicacao/dto/mensalidade/FindMensalidadeInputDTO';

import {
    FindMensalidadeOutputDTO
} from '../../../../aplicacao/dto/mensalidade/FindMensalidadeOutputDTO';

import {
    ListMensalidadeOutputDTO
} from '../../../../aplicacao/dto/mensalidade/ListMensalidadeOutputDTO';

export class MensalidadeControle {

    constructor(
        private readonly findMensalidade: UseCase<
            FindMensalidadeInputDTO,
            FindMensalidadeOutputDTO | null
        >,

        private readonly listMensalidade: UseCase<
            void,
            ListMensalidadeOutputDTO
        >
    ) {}

    buscar = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const { id } = req.params;

            if (typeof id !== 'string' || !id.trim()) {
                res.status(400).json({
                    mensagem: 'ID da mensalidade inválido.'
                });
                return;
            }

            const mensalidade = await this.findMensalidade.execute({
                id: id.trim()
            });

            if (!mensalidade) {
                res.status(404).json({
                    mensagem: 'Mensalidade não encontrada.'
                });
                return;
            }

            res.status(200).json(mensalidade);

        } catch (erro) {
            next(erro);
        }
    };

    listar = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const mensalidades =
                await this.listMensalidade.execute();

            res.status(200).json(mensalidades);

        } catch (erro) {
            next(erro);
        }
    };
}