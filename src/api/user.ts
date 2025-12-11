import type { PasswordModel, UserProfileModel } from '@/api/model/userModel';
import { request } from '@/utils/request';

const Api = {
  UpdatePassword: '/users/password',
  UpdateProfile: '/users/profile',
};

export function updatePassword(data: PasswordModel) {
  return request.post({
    url: Api.UpdatePassword,
    data,
  });
}

export function updateUserProfile(data: UserProfileModel) {
  return request.put({
    url: Api.UpdateProfile,
    data,
  });
}
