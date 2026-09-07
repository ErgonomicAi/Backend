import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
@Injectable()
export class AdminGuard implements CanActivate { canActivate(context: ExecutionContext) { if (context.switchToHttp().getRequest().user?.role !== 'admin') throw new ForbiddenException('Admin only'); return true; } }
