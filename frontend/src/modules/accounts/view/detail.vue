<template>
  <detail-app ref="detailAppRef" :config="detailConfig" @edit="editDialogRef?.open()">
    <template #tab-transactions>
      <transaction-list-app :view="{ type: 'account', data: detailAppRef?.formData }" @updated="detailAppRef?.load()" />
    </template>
    <template #edit-dialog>
      <edit-dialog-app ref="editDialogRef" :uid="detailAppRef?.formData?.uid" @submitted="detailAppRef?.load()" />
    </template>
  </detail-app>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { t } from '@/translate';
import formatter from '@/services/formatter';
import DetailApp from '@/layouts/shared/detail.vue';

import AccountApi from '@/modules/accounts/api';
import type { Account } from '@/modules/accounts/type';

import EditDialogApp from '@/modules/accounts/components/dialogs/edit.vue';
import TransactionListApp from '@/modules/transactions/view/list.vue';

const detailAppRef = ref<InstanceType<typeof DetailApp>>();
const editDialogRef = ref<InstanceType<typeof EditDialogApp>>();

const detailConfig = ref<InstanceType<typeof DetailApp>["$props"]["config"]>({
  load: AccountApi.get,
  sideBar: (data: Account) => [
    { label: t('name'), value: data.name },
    { label: t('description'), value: data.description },
    { label: t('createdAt'), value: formatter.date(data.created_at) },
  ],
  tabs: [
    { name: 'transactions', permission: 'transactions.access' }
  ],
  editPermission: 'accounts.update',
});
</script>