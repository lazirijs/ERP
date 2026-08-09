<template>
  <detail-app ref="detailAppRef" :config="detailConfig" @edit="editDialogRef?.open()">
    <template #tab-items>
      <sale-items-list-app :view="{ type: 'sale', data: detailAppRef?.formData }" :hide-create="detailAppRef?.formData?.status === 1" @updated="detailAppRef?.load()" />
    </template>

    <template #tab-transactions>
      <transaction-list-app :view="{ type: 'sale', data: detailAppRef?.formData }" :hide-create="detailAppRef?.formData?.status === 1" @updated="detailAppRef?.load()" />
    </template>

    <template #edit-dialog>
      <edit-dialog-app ref="editDialogRef" :uid="detailAppRef?.formData?.uid" @submitted="detailAppRef?.load()" />
    </template>

    <batch-add-dialog-app ref="batchAddDialogRef" :sale_uid="detailAppRef?.formData?.uid" @submitted="detailAppRef?.load()" />
    <item-edit-dialog-app ref="itemEditDialogRef" @submitted="detailAppRef?.load()" />
  </detail-app>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { t } from '@/translate';
import formatter from '@/services/formatter';
import DetailApp from '@/layouts/shared/detail.vue';

import SaleApi from '@/modules/sales/api';
import type { Sale } from '@/modules/sales/type';
import { status } from '@/modules/sales/constant';

import EditDialogApp from '@/modules/sales/components/dialogs/edit.vue';
import BatchAddDialogApp from '@/modules/sales/items/components/dialogs/batch-add.vue';
import ItemEditDialogApp from '@/modules/sales/items/components/dialogs/edit.vue';

import SaleItemsListApp from '@/modules/sales/items/view/list.vue';
import TransactionListApp from '@/modules/transactions/view/list.vue';

const detailAppRef = ref<InstanceType<typeof DetailApp>>();
const editDialogRef = ref<InstanceType<typeof EditDialogApp>>();

const detailConfig = ref<InstanceType<typeof DetailApp>["$props"]["config"]>({
  load: SaleApi.get,
  sideBar: (data: Sale) => [
    { label: t('status'), badge: status[data.status] },
    { label: t('name'), value: data.name },
    { label: t(data.project?.name ? 'project' : 'client'), value: data.project?.name || data.client?.name },

    { label: t('totalAmountItems'), value: formatter.currency(data.total_amount) },
    { label: t('totalAmountReceived'), value: formatter.currency(data.total_amount_received) },
    { label: t('totalAmountExpensed'), value: formatter.currency(data.total_amount_expensed) },
    
    { label: t('note'), value: data.note },
    { label: t('createdAt'), value: formatter.date(data.created_at) },
  ],
  tabs: [
    { name: 'items', permission: '' },
    { name: 'transactions', permission: 'transactions.access' }
  ],
  editPermission: 'sales.update',
});
</script>