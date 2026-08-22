<template>
  <dialog-app ref="dialogRef" :title="$t('editClient')" :config="configDialog" @submitted="emit('submitted')">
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
import DialogApp, { type ConfigDialogType } from '@/layouts/shared/dialog';

import ClientApi from '@/modules/clients/api';
import type { ClientUpdateBody } from '@/modules/clients/type';

const emit = defineEmits<{ submitted: [] }>();

const props = defineProps<{
  uid: string;
}>();

const { t } = useI18n();

const dialogRef = ref<InstanceType<typeof DialogApp>>();

const configDialog = ref<ConfigDialogType<ClientUpdateBody>>({
  form: {
    data: { uid: props.uid, name: '', contact: '', address: '' },
    rules: {
      uid: [{ required: true, message: t('required'), trigger: 'submit' }],
      name: [
        { required: true, message: t('required'), trigger: 'submit' },
        { min: 3, max: 50, message: t('lengthShouldBe3To50'), trigger: 'submit' },
      ],
      contact: { min: 3, max: 50, message: t('lengthShouldBe3To50'), trigger: 'submit' },
      address: { min: 3, max: 100, message: t('lengthShouldBe3To100'), trigger: 'submit' }
    }
  },
  load: async () => {
    const response = await ClientApi.get(props.uid);
    configDialog.value.form.data = response.detail;
  },
  submit: ClientApi.update
});

defineExpose({
  open: () => dialogRef.value?.open()
});
</script>