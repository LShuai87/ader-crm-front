<template>
  <t-row :gutter="[24, 24]">
    <t-col :flex="3">
      <div class="user-left-greeting">
        <div>
          Hi，{{ userInfo.name }}
          <span class="regular"> {{ t('pages.user.markDay') }}</span>
        </div>
        <img src="@/assets/assets-tencent-logo.png" class="logo" />
      </div>

      <t-card class="user-info-list" :title="t('pages.user.personalInfo.title')" :bordered="false">
        <template #actions>
          <t-space>
            <t-button theme="primary" variant="text" @click="handleEditProfile">
              <template #icon><t-icon name="edit" /> </template>修改个人信息
            </t-button>
            <t-button theme="danger" variant="text" @click="handleChangePassword">
              <template #icon><t-icon name="lock-on" /></template> 修改密码
            </t-button>
          </t-space>
        </template>
        <t-descriptions :column="2" item-layout="vertical">
          <t-descriptions-item label="姓名">{{ userInfo.name }}</t-descriptions-item>
          <t-descriptions-item label="手机号">{{ userInfo.phone || '-' }}</t-descriptions-item>
          <t-descriptions-item label="邮箱">{{ userInfo.email || '-' }}</t-descriptions-item>
          <t-descriptions-item label="职位">{{ userInfo.position || '-' }}</t-descriptions-item>
          <t-descriptions-item label="角色">{{ userInfo.roles.join(', ') }}</t-descriptions-item>
        </t-descriptions>
      </t-card>
    </t-col>
    <t-col :flex="1">
      <t-card class="user-intro" :bordered="false">
        <t-avatar size="80px">{{ userInfo.name.charAt(0).toUpperCase() }}</t-avatar>
        <div class="name">{{ userInfo.name }}</div>
        <div class="position">{{ userInfo.position || 'Employee' }}</div>
      </t-card>

      <t-card :title="t('pages.user.teamMember')" class="user-team" :bordered="false">
        <t-list :split="false">
          <t-list-item v-for="(item, index) in TEAM_MEMBERS" :key="index">
            <t-list-item-meta :image="item.avatar" :title="item.title" :description="item.description" />
          </t-list-item>
        </t-list>
      </t-card>
    </t-col>
  </t-row>
  <!-- Edit Profile Dialog -->
  <t-dialog
    v-model:visible="editProfileVisible"
    header="修改个人信息"
    :confirm-btn="{ content: '保存', theme: 'primary', loading: submitting }"
    @confirm="submitEditProfile"
  >
    <t-form ref="editProfileForm" :data="profileFormData" :rules="profileRules" label-align="top">
      <t-form-item label="姓名" name="name">
        <t-input v-model="profileFormData.name" placeholder="请输入姓名" />
      </t-form-item>
      <t-form-item label="手机号" name="phone">
        <t-input v-model="profileFormData.phone" placeholder="请输入手机号" />
      </t-form-item>
      <t-form-item label="邮箱" name="email">
        <t-input v-model="profileFormData.email" placeholder="请输入邮箱" />
      </t-form-item>
      <t-form-item label="职位" name="position">
        <t-input v-model="profileFormData.position" placeholder="请输入职位" />
      </t-form-item>
    </t-form>
  </t-dialog>
  <!-- Change Password Dialog -->
  <t-dialog
    v-model:visible="changePasswordVisible"
    header="修改密码"
    :confirm-btn="{ content: '确认修改', theme: 'primary', loading: submitting }"
    @confirm="submitChangePassword"
  >
    <t-form ref="passwordForm" :data="passwordFormData" :rules="passwordRules" label-align="top">
      <t-form-item label="旧密码" name="oldPassword">
        <t-input v-model="passwordFormData.oldPassword" type="password" placeholder="请输入旧密码" />
      </t-form-item>
      <t-form-item label="新密码" name="newPassword">
        <t-input v-model="passwordFormData.newPassword" type="password" placeholder="请输入新密码" />
      </t-form-item>
      <t-form-item label="确认新密码" name="confirmPassword">
        <t-input v-model="passwordFormData.confirmPassword" type="password" placeholder="请再次输入新密码" />
      </t-form-item>
    </t-form>
  </t-dialog>
</template>
<script setup lang="ts">
import type { FormInstanceFunctions, FormRules } from 'tdesign-vue-next';
import { MessagePlugin } from 'tdesign-vue-next';
import { computed, reactive, ref } from 'vue';

import { t } from '@/locales';
import { useUserStore } from '@/store';

import { TEAM_MEMBERS } from './constants';

const userStore = useUserStore();
const userInfo = computed(() => userStore.userInfo);

// Edit Profile Logic
const editProfileVisible = ref(false);
const profileFormData = reactive({
  name: '',
  phone: '',
  email: '',
  position: '',
});
const profileRules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  email: [{ email: true, message: '请输入正确的邮箱格式', trigger: 'blur' }],
};

const handleEditProfile = () => {
  profileFormData.name = userInfo.value.name;
  profileFormData.phone = userInfo.value.phone || '';
  profileFormData.email = userInfo.value.email || '';
  profileFormData.position = userInfo.value.position || '';
  editProfileVisible.value = true;
};

const submitting = ref(false);
const editProfileForm = ref<FormInstanceFunctions>(null);

const submitEditProfile = async () => {
  const validateResult = await editProfileForm.value.validate();
  if (validateResult === true) {
    submitting.value = true;
    try {
      await userStore.updateUserInfo(profileFormData);
      MessagePlugin.success('个人信息更新成功');
      editProfileVisible.value = false;
    } catch (e) {
      MessagePlugin.error(e.message || '更新失败');
    } finally {
      submitting.value = false;
    }
  }
};

// Change Password Logic
const changePasswordVisible = ref(false);
const passwordFormData = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const validateConfirmPassword = (val: string) => {
  if (val !== passwordFormData.newPassword) {
    return { result: false, message: '两次输入的密码不一致', type: 'error' as const };
  }
  return true;
};

const passwordRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入旧密码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
};

const handleChangePassword = () => {
  passwordFormData.oldPassword = '';
  passwordFormData.newPassword = '';
  passwordFormData.confirmPassword = '';
  changePasswordVisible.value = true;
};

const passwordForm = ref<FormInstanceFunctions>(null);

const submitChangePassword = async () => {
  const validateResult = await passwordForm.value.validate();
  if (validateResult === true) {
    submitting.value = true;
    try {
      await userStore.changePassword({
        oldPassword: passwordFormData.oldPassword,
        newPassword: passwordFormData.newPassword,
      });
      MessagePlugin.success('密码修改成功');
      changePasswordVisible.value = false;
    } catch (e) {
      MessagePlugin.error(e.message || '修改失败');
    } finally {
      submitting.value = false;
    }
  }
};
</script>
<style lang="less" scoped>
@import './index.less';

.user-left-greeting {
  margin-bottom: 24px;
}

.user-info-list {
  margin-top: 24px;
}
</style>
