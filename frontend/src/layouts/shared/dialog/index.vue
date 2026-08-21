<template>
  <el-dialog v-bind="$attrs" v-model="dialogModel" align-center class="min-w-11/12 md:min-w-1/4! md:max-w-1/4!" @closed="reset()" :before-close="(done: any) => !loadingContainer.includes('submit') && done()">
    <el-form ref="formRef" v-loading="loadingContainer.includes('submit')" :model="props.config.form.data" :rules="props.config.form.rules" @submit.prevent="submit()" label-position="top" class="w-full grid gap-4">
      <slot name="form" />

      <el-form-item class="mb-0! mt-8">
        <div class="ml-auto">
          <el-button @click="close({})">
            {{ $t("close") }}
          </el-button>
          <el-button type="primary" @click="submit()">
            {{ $t("save") }}
          </el-button>
        </div>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ElMessage } from 'element-plus';
import confirmDialog, { type ConfirmDialogParams } from '@/services/dialog/confirm';
import type { FormInstance, FormItemRule } from 'element-plus'
import type { ApiResponse } from '@/api/type';

const emit = defineEmits<{
    submitted: [payload: any]
}>();

const props = defineProps<{
    config: {
        form: {
            rules: Record<string, FormItemRule | FormItemRule[]>
            data: Record<string, any>
        }
        load?: () => Promise<void>
        confirmDialog: ConfirmDialogParams
        submit: (data: any) => Promise<ApiResponse<any>>
    }
}>();

const { t } = useI18n();

const loadingContainer = ref<('submit' | 'loading')[]>([]);

const formRef = ref<FormInstance>();
const dialogModel = ref<boolean>(false);

const reset = (formEl: FormInstance | undefined = formRef.value) => {
  if (!formEl) return;
  formEl.resetFields();
};

const close = ({ formEl, response }: { formEl?: FormInstance, response?: any }) => {
  reset(formEl || formRef.value);
  if (response) emit('submitted', response);
  dialogModel.value = false;
};

const submit = async (formEl: FormInstance | undefined = formRef.value) => {
  if (!formEl) return;
  await formEl.validate(async (valid, fields) => {
    if (valid) {
      await confirmDialog(props.config.confirmDialog);
      try {
        loadingContainer.value.push('submit');
        const response = await props.config.submit(props.config.form.data);
        ElMessage.success(t('formSavedSuccessfully'));
        close({
            formEl,
            response
        });
      } catch (error: any) {
        const errorMessage = error?.detail?.message || t('failedToSaveForm');
        ElMessage.error(errorMessage);
      } finally {
        loadingContainer.value = loadingContainer.value.filter(item => item !== 'submit');
      }
    } else {
      const firstError = Object.values(fields!)[0][0];
      ElMessage.error(`${t(firstError.field!)}: ${firstError.message}`);
    }
  })
};

const open = async () => {
    if (props.config?.load) loadingContainer.value.push('loading');
    dialogModel.value = true;
    try {
        await props.config?.load?.();
    } catch (error: any) {
        const errorMessage = error?.detail?.message || t('loadingFailed');
        ElMessage.error(errorMessage);
        dialogModel.value = false;
    } finally {
        loadingContainer.value = loadingContainer.value.filter(item => item !== 'loading');
    }
};

defineExpose({
  open
});
</script>