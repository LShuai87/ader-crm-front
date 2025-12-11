import { defineStore } from 'pinia';

import { logout } from '@/api/auth';
import type { PasswordModel, UserProfileModel } from '@/api/model/userModel';
import { updatePassword, updateUserProfile } from '@/api/user';
import { usePermissionStore } from '@/store';
import type { UserInfo } from '@/types/interface';
import { request } from '@/utils/request';

const InitUserInfo: UserInfo = {
  name: '', // 用户名，用于展示在页面右上角头像处
  roles: [], // 前端权限模型使用 如果使用请配置modules/permission-fe.ts使用
  phone: '',
  email: '',
  position: '',
};

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    refreshToken: '',
    userInfo: { ...InitUserInfo },
  }),
  getters: {
    roles: (state) => {
      return state.userInfo?.roles;
    },
  },
  actions: {
    async login(payload: Record<string, unknown>) {
      const data = await request.post<{ accessToken: string; refreshToken: string }>({
        url: '/auth/login',
        data: {
          username: (payload as any).account ?? (payload as any).username,
          password: (payload as any).password,
          deviceInfo: 'Web-Client',
        },
      });
      this.token = data.accessToken;
      this.refreshToken = data.refreshToken;
    },
    async refresh() {
      if (!this.refreshToken) throw new Error('缺少刷新令牌');
      const data = await request.post<{ accessToken: string; refreshToken: string }>(
        {
          url: '/auth/refresh',
          data: { refreshToken: this.refreshToken, deviceInfo: 'Web-Client' },
        },
        { withToken: false },
      );
      this.token = data.accessToken;
      this.refreshToken = data.refreshToken;
    },
    async getUserInfo() {
      const mockRemoteUserInfo = async (token: string) => {
        if (token === 'main_token') {
          return {
            name: 'Tencent',
            roles: ['all'], // 前端权限模型使用 如果使用请配置modules/permission-fe.ts使用
            phone: '13923734567',
            email: 'admin@tencent.com',
            position: 'Manager',
          };
        }
        return {
          name: 'td_dev',
          roles: ['UserIndex', 'DashboardBase', 'login'], // 前端权限模型使用 如果使用请配置modules/permission-fe.ts使用
          phone: '13923734567',
          email: 'dev@tencent.com',
          position: 'Developer',
        };
      };
      const res = await mockRemoteUserInfo(this.token);

      this.userInfo = res;
    },
    async logout() {
      try {
        if (this.refreshToken) {
          await logout(this.refreshToken);
        }
      } catch (error) {
        console.error('Logout failed:', error);
      }
      this.token = '';
      this.refreshToken = '';
      this.userInfo = { ...InitUserInfo };
    },
    async updateUserInfo(data: UserProfileModel) {
      await updateUserProfile(data);
      this.userInfo = { ...this.userInfo, ...data };
    },
    async changePassword(data: PasswordModel) {
      await updatePassword(data);
    },
  },
  persist: {
    afterRestore: () => {
      const permissionStore = usePermissionStore();
      permissionStore.initRoutes();
    },
    key: 'user',
    paths: ['token', 'refreshToken'],
  },
});
