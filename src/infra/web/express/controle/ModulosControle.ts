import type { Request, Response, NextFunction } from 'express';

interface ExecUseCase { execute(input: any): Promise<any>; }
type Exec = (input: any) => Promise<any>;

export class ModulosControle {
 constructor(
  profissionalCreate:ExecUseCase,
  profissionalFind:ExecUseCase,
  profissionalList:ExecUseCase,
  profissionalUpdate:ExecUseCase,
  fichaCreate:ExecUseCase,
  fichaList:ExecUseCase,
  fichaAtivarUseCase:ExecUseCase,
  itemCreate:ExecUseCase,
  itemList:ExecUseCase,
  agendamentoCreate:ExecUseCase,
  agendamentoList:ExecUseCase,
  agendamentoCancelarUseCase:ExecUseCase,
  reservaCreate:ExecUseCase,
  reservaCancelarUseCase:ExecUseCase,
  frequenciaCreate:ExecUseCase,
  frequenciaList:ExecUseCase,
  avisoCreate:ExecUseCase,
  avisoList:ExecUseCase,
  usuarioAvisoVincularUseCase:ExecUseCase
 ) {
  this.profissionalCriar=this.handler(profissionalCreate,201);
  this.profissionalBuscar=this.handler(profissionalFind);
  this.profissionalListar=this.handler(profissionalList);
  this.profissionalAtualizar=this.handler(profissionalUpdate);
  this.fichaCriar=this.handler(fichaCreate,201);
  this.fichaListar=this.handler(fichaList);
  this.fichaAtivar=this.handler(fichaAtivarUseCase);
  this.itemCriar=this.handler(itemCreate,201);
  this.itemListar=this.handler(itemList);
  this.agendamentoCriar=this.handler(agendamentoCreate,201);
  this.agendamentoListar=this.handler(agendamentoList);
  this.agendamentoCancelar=this.handler(agendamentoCancelarUseCase);
  this.reservaCriar=this.handler(reservaCreate,201);
  this.reservaCancelar=this.handler(reservaCancelarUseCase);
  this.frequenciaCriar=this.handler(frequenciaCreate,201);
  this.frequenciaListar=this.handler(frequenciaList);
  this.avisoCriar=this.handler(avisoCreate,201);
  this.avisoListar=this.handler(avisoList);
  this.usuarioAvisoVincular=this.handler(usuarioAvisoVincularUseCase,201);
 }
 private handler(useCase:ExecUseCase, status=200){return async(req:Request,res:Response,next:NextFunction)=>{try{const input=Object.keys(req.body??{}).length?{...req.body,...req.params}:req.params;const r=await useCase.execute(input);if(r===null){res.status(404).json({erro:'Registro não encontrado.'});return;}res.status(status).json(r);}catch(e){next(e);}};}
 profissionalCriar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 profissionalBuscar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 profissionalListar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 profissionalAtualizar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 fichaCriar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 fichaListar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 fichaAtivar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 itemCriar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 itemListar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 agendamentoCriar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 agendamentoListar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 agendamentoCancelar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 reservaCriar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 reservaCancelar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 frequenciaCriar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 frequenciaListar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 avisoCriar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 avisoListar!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
 usuarioAvisoVincular!: (req:Request,res:Response,next:NextFunction)=>Promise<void>;
}
