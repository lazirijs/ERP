<template>
  <dialog-app ref="dialogRef" :title="$t('createClient')" :config="configDialog" @submitted="emit('submitted')">
    <template #form>
      <el-form-item :label="$t('name')" prop="name" class="mb-0!">
        <el-input v-model="configDialog.form.data.name" :placeholder="$t('client')" />
      </el-form-item>

      <el-form-item :label="$t('contact')" prop="contact" class="mb-0!">
        <el-input v-model="configDialog.form.data.contact" :placeholder="$t('contact')" />
      </el-form-item>

      <el-form-item :label="$t('address')" prop="address" class="mb-0!">
        <el-input v-model="configDialog.form.data.address" :placeholder="$t('address')" />
      </el-form-item>
    </template>
  </dialog-app>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import DialogApp, { type DialogType } from '@/layouts/shared/dialog';

import ClientApi from '@/modules/clients/api';
import type { ClientCreateBody } from '@/modules/clients/type';

const emit = defineEmits<{ submitted: [] }>();

const { t } = useI18n();

const dialogRef = ref<InstanceType<typeof DialogApp>>();

const configDialog = ref<DialogType<ClientCreateBody>>({
  form: {
    data: { name: '', contact: '', address: '' },
    rules: {
      name: [
        { required: true, message: t('required'), trigger: 'submit' },
        { min: 3, max: 50, message: t('lengthShouldBe3To50'), trigger: 'submit' },
      ],
      contact: { min: 3, max: 50, message: t('lengthShouldBe3To50'), trigger: 'submit' },
      address: { min: 3, max: 100, message: t('lengthShouldBe3To100'), trigger: 'submit' }
    }
  },
  confirmDialog: {
    message: 'areYouSureYouWantToCreateThisClient?',
    title: 'createClient',
    confirmButtonText: 'create',
    confirmButtonType: 'primary',
    cancelButtonText: 'cancel',
    type: 'info'
  },
  submit: ClientApi.create
});

defineExpose({
  open: () => dialogRef.value?.open()
});
</script>