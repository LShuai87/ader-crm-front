import { request } from '@/utils/request';

export function logout(refreshToken: string) {
  return request.post({
    url: '/auth/logout',
    data: {
      refreshToken,
    },
  });
}
