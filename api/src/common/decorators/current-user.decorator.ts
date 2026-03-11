import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '@prisma/client';

export type JwtPayload = {
  sub: string;
  email: string;
};

export const CurrentUser = createParamDecorator(
  (data: keyof User | undefined, ctx: ExecutionContext): User | JwtPayload | string => {
    const request = ctx.switchToHttp().getRequest();//obtenemos el request del contexto
    const user = request.user; //obtenemos el usuario del request

    if (data) { //si se proporciona un dato, retornamos el dato del usuario
      return user?.[data];
    }

    return user;//el usuario se encuentra en el request.user
  },
);
