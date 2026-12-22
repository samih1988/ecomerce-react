import { ApiResult } from '../../../../core/api/apiResult';
import { AuthSession, LoginParams, RegisterParams } from '../entities/authSession';

export interface AuthRepository {
  login(params: LoginParams): Promise<ApiResult<AuthSession>>;
  register(params: RegisterParams): Promise<ApiResult<AuthSession>>;
}
